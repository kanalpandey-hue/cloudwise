
export const CLOUD_CONFIG = {
  hoursPerDay: 24,
  daysPerMonth: 30,
  hoursPerMonth: 720,
  targetUtilization: 0.7,
  minimumInstances: 1,
  scaleUpDelayHours: 1,

  pricing: {
    smallVM: { hourly: 4, capacity: 100 },
    mediumVM: { hourly: 8, capacity: 200 },
    largeVM: { hourly: 16, capacity: 400 },
    paas: { hourly: 6, capacity: 150 },
    reservedDiscount: 0.4,
    saasPerUser: 150,
    storagePerGB: 2,
    transferPerGB: 5,
    onPremise: {
      infrastructure: 240000,
      months: 36,
      maintenance: 3000,
      capacity: 400,
    },
  },
} as const;
