
type WorkloadInput = {
  application: string;
  storage: number;
  dataTransfer: number;
  osControl: string;
  campusData: string;
};

type Recommendation = {
  serviceModel: string;
  serviceReason: string;
  deploymentModel: string;
  deploymentReason: string;
};

export function getRecommendation(
  workload: WorkloadInput
): Recommendation {
  let serviceModel: string;
  let serviceReason: string;

  if (workload.osControl === "Yes") {
    serviceModel = "IaaS";
    serviceReason =
      "Your application requires OS-level control. IaaS provides control over virtual machines, operating systems and infrastructure.";
  } else if (workload.application === "College ERP") {
    serviceModel = "SaaS";
    serviceReason =
      "A standard college ERP can use ready-made software without managing the underlying infrastructure.";
  } else {
    serviceModel = "PaaS";
    serviceReason =
      "PaaS provides an application development and deployment platform without requiring you to manage the operating system.";
  }

  let deploymentModel: string;
  let deploymentReason: string;

  if (workload.campusData === "Yes") {
    deploymentModel = "Private Cloud";
    deploymentReason =
      "Your data must remain on campus. A private cloud provides dedicated infrastructure and greater control over data location.";
  } else {
    deploymentModel = "Public Cloud";
    deploymentReason =
      "Your application does not require campus-only data storage. Public cloud offers shared infrastructure, scalability and flexible resource usage.";
  }

  return {
    serviceModel,
    serviceReason,
    deploymentModel,
    deploymentReason,
  };
}
