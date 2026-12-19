
import { CLOUD_CONFIG } from "@/lib/config";

export type VmConfiguration = {
  name: string;
  capacity: number;
  hourlyRate: number;
};

export type HourlySimulation = {
  hour: number;
  requestsPerSecond: number;
  requiredInstances: number;
  provisionedInstances: number;
  availableCapacity: number;
  excessInstances: number;
  slaBreached: boolean;
};

export type ElasticityResult = {
  vm: VmConfiguration;
  hourlyResults: HourlySimulation[];
  staticInstances: number;
  staticDailyCost: number;
  autoscaledDailyCost: number;
  dailySavings: number;
  monthlySavings: number;
  wastedInstanceHours: number;
  slaBreachHours: number;
  totalInstanceHours: number;
};

export const VM_CONFIGURATIONS: VmConfiguration[] = [
  {
    name: "Small VM",
    capacity: CLOUD_CONFIG.pricing.smallVM.capacity,
    hourlyRate: CLOUD_CONFIG.pricing.smallVM.hourly,
  },
  {
    name: "Medium VM",
    capacity: CLOUD_CONFIG.pricing.mediumVM.capacity,
    hourlyRate: CLOUD_CONFIG.pricing.mediumVM.hourly,
  },
  {
    name: "Large VM",
    capacity: CLOUD_CONFIG.pricing.largeVM.capacity,
    hourlyRate: CLOUD_CONFIG.pricing.largeVM.hourly,
  },
];

function getRequiredInstances(
  requestsPerSecond: number,
  capacityPerInstance: number
): number {
  return Math.max(
    CLOUD_CONFIG.minimumInstances,
    Math.ceil(
      requestsPerSecond /
        (capacityPerInstance * CLOUD_CONFIG.targetUtilization)
    )
  );
}

export function simulateElasticity(
  traffic: number[],
  vm: VmConfiguration
): ElasticityResult {
  if (traffic.length !== CLOUD_CONFIG.hoursPerDay) {
    throw new Error("Traffic must contain exactly 24 hourly values.");
  }

  if (
    traffic.some((value) => !Number.isFinite(value) || value < 0)
  ) {
    throw new Error("Traffic values must be non-negative numbers.");
  }

  if (
    !Number.isFinite(vm.capacity) ||
    !Number.isFinite(vm.hourlyRate) ||
    vm.capacity <= 0 ||
    vm.hourlyRate < 0
  ) {
    throw new Error("Invalid VM configuration.");
  }

  const requiredByHour = traffic.map((requests) =>
    getRequiredInstances(requests, vm.capacity)
  );

  const staticInstances = Math.max(...requiredByHour);

  const staticDailyCost =
    staticInstances *
    vm.hourlyRate *
    CLOUD_CONFIG.hoursPerDay;
let activeInstances: number = CLOUD_CONFIG.minimumInstances;
let pendingScaleUp: number = CLOUD_CONFIG.minimumInstances;

  let autoscaledDailyCost = 0;
  let wastedInstanceHours = 0;
  let slaBreachHours = 0;
  let totalInstanceHours = 0;

  const hourlyResults: HourlySimulation[] = [];

  for (
    let hour = 0;
    hour < CLOUD_CONFIG.hoursPerDay;
    hour++
  ) {
    const requests = traffic[hour];
    const requiredInstances = requiredByHour[hour];

    activeInstances = Math.max(activeInstances, pendingScaleUp);

    if (requiredInstances < activeInstances) {
      activeInstances = requiredInstances;
    }

    const availableCapacity =
      activeInstances *
      vm.capacity *
      CLOUD_CONFIG.targetUtilization;

    const slaBreached = requests > availableCapacity;

    if (slaBreached) slaBreachHours++;

    const excessInstances = Math.max(
      0,
      activeInstances - requiredInstances
    );

    autoscaledDailyCost += activeInstances * vm.hourlyRate;
    wastedInstanceHours += excessInstances;
    totalInstanceHours += activeInstances;

    hourlyResults.push({
      hour,
      requestsPerSecond: requests,
      requiredInstances,
      provisionedInstances: activeInstances,
      availableCapacity,
      excessInstances,
      slaBreached,
    });

    pendingScaleUp = Math.max(activeInstances, requiredInstances);
  }

  const dailySavings = staticDailyCost - autoscaledDailyCost;

  return {
    vm,
    hourlyResults,
    staticInstances,
    staticDailyCost,
    autoscaledDailyCost,
    dailySavings,
    monthlySavings:
      dailySavings * CLOUD_CONFIG.daysPerMonth,
    wastedInstanceHours,
    slaBreachHours,
    totalInstanceHours,
  };
}
