
import { CLOUD_CONFIG } from "@/lib/config";

type CostInput = {
  storage: number;
  dataTransfer: number;
  traffic: number[];
  users: number;
};

type CostBreakdown = {
  name: string;
  computeCost: number;
  storageCost: number;
  transferCost: number;
  totalCost: number;
  capacityWarning?: string;
};

const PRICING = CLOUD_CONFIG.pricing;
const UTILIZATION = CLOUD_CONFIG.targetUtilization;

function requiredInstances(requests: number, capacity: number) {
  return Math.max(
    CLOUD_CONFIG.minimumInstances,
    Math.ceil(requests / (capacity * UTILIZATION))
  );
}

function getIaaSInstanceCounts(requests: number) {
  const requiredCapacity = Math.max(1, requests / UTILIZATION);

  const largeCount = Math.floor(
    requiredCapacity / PRICING.largeVM.capacity
  );

  let remaining =
    requiredCapacity - largeCount * PRICING.largeVM.capacity;

  const mediumCount = Math.floor(
    remaining / PRICING.mediumVM.capacity
  );

  remaining -= mediumCount * PRICING.mediumVM.capacity;

  const smallCount =
    remaining > 0
      ? Math.ceil(remaining / PRICING.smallVM.capacity)
      : 0;

  return { largeCount, mediumCount, smallCount };
}

function getIaaSHourlyCost(counts: {
  largeCount: number;
  mediumCount: number;
  smallCount: number;
}) {
  return (
    counts.largeCount * PRICING.largeVM.hourly +
    counts.mediumCount * PRICING.mediumVM.hourly +
    counts.smallCount * PRICING.smallVM.hourly
  );
}

function calculateIaaSCompute(traffic: number[]) {
  const dailyCost = traffic.reduce(
    (total, requests) =>
      total + getIaaSHourlyCost(getIaaSInstanceCounts(requests)),
    0
  );

  return dailyCost * CLOUD_CONFIG.daysPerMonth;
}

function calculateReservedIaaSCompute(traffic: number[]) {
  const peakTraffic = Math.max(...traffic);
  const reservedFleet = getIaaSInstanceCounts(peakTraffic);

  const fullHourlyRate = getIaaSHourlyCost(reservedFleet);

  return (
    fullHourlyRate *
    CLOUD_CONFIG.hoursPerMonth *
    (1 - PRICING.reservedDiscount)
  );
}

function calculateMonthlyCompute(
  traffic: number[],
  capacity: number,
  hourlyRate: number
) {
  const dailyCost = traffic.reduce(
    (total, requests) =>
      total + requiredInstances(requests, capacity) * hourlyRate,
    0
  );

  return dailyCost * CLOUD_CONFIG.daysPerMonth;
}

export function calculateCosts(input: CostInput): CostBreakdown[] {
  if (
    !Array.isArray(input.traffic) ||
    input.traffic.length !== CLOUD_CONFIG.hoursPerDay
  ) {
    throw new Error("Traffic must contain exactly 24 hourly values.");
  }

  if (
    !Number.isFinite(input.storage) ||
    input.storage < 0 ||
    !Number.isFinite(input.dataTransfer) ||
    input.dataTransfer < 0 ||
    !Number.isInteger(input.users) ||
    input.users < 1 ||
    input.traffic.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error("Invalid workload values.");
  }

  const storageCost = input.storage * PRICING.storagePerGB;
  const transferCost = input.dataTransfer * PRICING.transferPerGB;

  const iaasCompute = calculateIaaSCompute(input.traffic);
  const reservedCompute = calculateReservedIaaSCompute(input.traffic);

  const paasCompute = calculateMonthlyCompute(
    input.traffic,
    PRICING.paas.capacity,
    PRICING.paas.hourly
  );

  const saasCompute = input.users * PRICING.saasPerUser;

  const onPremiseCompute =
    PRICING.onPremise.infrastructure / PRICING.onPremise.months +
    PRICING.onPremise.maintenance;

  const peakTraffic = Math.max(...input.traffic);

  const onPremiseWarning =
    peakTraffic > PRICING.onPremise.capacity * UTILIZATION
      ? "Peak traffic exceeds the on-premise system's 70% target capacity."
      : undefined;

  const commonCosts = { storageCost, transferCost };

  return [
    {
      name: "On-demand IaaS",
      computeCost: iaasCompute,
      ...commonCosts,
      totalCost: iaasCompute + storageCost + transferCost,
    },
    {
      name: "Reserved IaaS",
      computeCost: reservedCompute,
      ...commonCosts,
      totalCost: reservedCompute + storageCost + transferCost,
    },
    {
      name: "PaaS",
      computeCost: paasCompute,
      ...commonCosts,
      totalCost: paasCompute + storageCost + transferCost,
    },
    {
      name: "SaaS",
      computeCost: saasCompute,
      ...commonCosts,
      totalCost: saasCompute + storageCost + transferCost,
    },
    {
      name: "On-premise",
      computeCost: onPremiseCompute,
      ...commonCosts,
      totalCost: onPremiseCompute + storageCost + transferCost,
      capacityWarning: onPremiseWarning,
    },
  ];
}
