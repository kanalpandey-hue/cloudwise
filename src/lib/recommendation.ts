
export type WorkloadInput = {
  application: string;
  storage: number;
  dataTransfer: number;
  osControl: string;
  campusData: string;
  sharedInstitutions?: string;
  publicFacing?: string;
};

export type Recommendation = {
  serviceModel: string;
  serviceReason: string;
  deploymentModel: string;
  deploymentReason: string;
};

export function getRecommendation(
  workload: WorkloadInput
): Recommendation {
  const {
    application,
    osControl,
    campusData,
    sharedInstitutions = "No",
    publicFacing = "No",
  } = workload;

  let serviceModel: string;
  let serviceReason: string;

  if (osControl === "Yes") {
    serviceModel = "IaaS";
    serviceReason =
      "The workload requires operating-system-level control. IaaS provides virtual machines, operating-system access and infrastructure configuration.";
  } else if (
    application === "College ERP" ||
    application === "Online Learning"
  ) {
    serviceModel = "SaaS";
    serviceReason =
      "This application can use ready-to-use software services, reducing infrastructure management and allowing users to access the application through a provider-managed platform.";
  } else {
    serviceModel = "PaaS";
    serviceReason =
      "The application can run on a managed application platform. PaaS reduces server administration while providing an environment for deploying and scaling application code.";
  }

  let deploymentModel: string;
  let deploymentReason: string;

  if (sharedInstitutions === "Yes") {
    deploymentModel = "Community Cloud";
    deploymentReason =
      "Multiple institutions share infrastructure with common requirements, policies or security needs. Community Cloud supports this shared arrangement.";
  } else if (campusData === "Yes" && publicFacing === "Yes") {
    deploymentModel = "Hybrid Cloud";
    deploymentReason =
      "Sensitive campus data can remain in a private environment while public-facing application components use public cloud resources. Hybrid Cloud combines both environments.";
  } else if (campusData === "Yes") {
    deploymentModel = "Private Cloud";
    deploymentReason =
      "The workload requires campus-controlled data storage. A private cloud provides dedicated infrastructure and greater control over data and security.";
  } else {
    deploymentModel = "Public Cloud";
    deploymentReason =
      "No campus-only data or shared-institution requirement was specified. Public Cloud provides provider-managed infrastructure, on-demand resources and usage-based pricing.";
  }

  return {
    serviceModel,
    serviceReason,
    deploymentModel,
    deploymentReason,
  };
}
