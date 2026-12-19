
import { NextResponse } from "next/server";
import { getRecommendation } from "@/lib/recommendation";
import { calculateCosts } from "@/lib/costCalculator";

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export async function POST(request: Request) {
  let body: unknown;

  // Handle invalid JSON separately as a client error.
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must contain valid JSON." },
      { status: 400 }
    );
  }

  if (!isObject(body) || !isObject(body.workload)) {
    return NextResponse.json(
      { error: "A valid workload object is required." },
      { status: 400 }
    );
  }

  const workload = body.workload;

  const {
    application,
    storage,
    dataTransfer,
    users,
    osControl,
    campusData,
    traffic,
  } = workload;

  const validApplication =
    typeof application === "string" &&
    application.trim().length > 0;

  const validStorage =
    typeof storage === "number" &&
    Number.isFinite(storage) &&
    storage >= 0;

  const validDataTransfer =
    typeof dataTransfer === "number" &&
    Number.isFinite(dataTransfer) &&
    dataTransfer >= 0;

  const validUsers =
    typeof users === "number" &&
    Number.isInteger(users) &&
    users >= 1;

  const validOSControl =
    osControl === "Yes" || osControl === "No";

  const validCampusData =
    campusData === "Yes" || campusData === "No";

  const validTraffic =
    Array.isArray(traffic) &&
    traffic.length === 24 &&
    traffic.every(
      (value: unknown) =>
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0
    );

  if (
    !validApplication ||
    !validStorage ||
    !validDataTransfer ||
    !validUsers ||
    !validOSControl ||
    !validCampusData ||
    !validTraffic
  ) {
    return NextResponse.json(
      {
        error:
          "Invalid workload. Provide a non-empty application, non-negative storage and data transfer, a positive integer user count, Yes/No control values, and exactly 24 non-negative hourly traffic values.",
      },
      { status: 400 }
    );
  }

  try {
    const recommendation = getRecommendation({
      application: application.trim(),
      storage,
      dataTransfer,
      osControl,
      campusData,
    });

    const costs = calculateCosts({
      storage,
      dataTransfer,
      users,
      traffic,
    });

    return NextResponse.json({
      success: true,
      workload,
      recommendation,
      costs,
    });
  } catch (error) {
    console.error("Estimate API error:", error);

    return NextResponse.json(
      { error: "Unable to calculate workload estimate." },
      { status: 500 }
    );
  }
}
