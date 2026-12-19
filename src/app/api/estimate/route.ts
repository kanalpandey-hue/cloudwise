
import { NextRequest, NextResponse } from "next/server";
import { getRecommendation } from "@/lib/recommendation";
import { calculateCosts } from "@/lib/costCalculator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      application,
      storage,
      dataTransfer,
      users,
      osControl,
      campusData,
      sharedInstitutions = "No",
      publicFacing = "No",
      traffic,
    } = body ?? {};

    if (
      typeof application !== "string" ||
      !application.trim() ||
      typeof storage !== "number" ||
      !Number.isFinite(storage) ||
      storage < 0 ||
      typeof dataTransfer !== "number" ||
      !Number.isFinite(dataTransfer) ||
      dataTransfer < 0 ||
      typeof users !== "number" ||
      !Number.isInteger(users) ||
      users < 1 ||
      typeof osControl !== "string" ||
      typeof campusData !== "string" ||
      typeof sharedInstitutions !== "string" ||
      typeof publicFacing !== "string" ||
      !Array.isArray(traffic) ||
      traffic.length !== 24 ||
      traffic.some(
        (value: unknown) =>
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid workload. Provide valid inputs and exactly 24 hourly traffic values.",
        },
        { status: 400 }
      );
    }

    const recommendation = getRecommendation({
      application: application.trim(),
      storage,
      dataTransfer,
      osControl,
      campusData,
      sharedInstitutions,
      publicFacing,
    });

    const costs = calculateCosts({
      storage,
      dataTransfer,
      traffic,
      users,
    });

    return NextResponse.json(
      {
        success: true,
        workload: {
          application: application.trim(),
          storage,
          dataTransfer,
          users,
          osControl,
          campusData,
          sharedInstitutions,
          publicFacing,
          traffic,
        },
        recommendation,
        costs,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Estimate API error:", error);

    return NextResponse.json(
      { error: "Invalid JSON or unable to calculate workload estimate." },
      { status: 400 }
    );
  }
}
