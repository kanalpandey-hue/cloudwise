import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export async function GET() {
  try {
    const scenarios = await prisma.scenario.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(scenarios);
  } catch (error) {
    console.error("Failed to fetch scenarios:", error);

    return NextResponse.json(
      { error: "Failed to fetch scenarios" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must contain valid JSON." },
      { status: 400 }
    );
  }

  if (
    !isObject(body) ||
    !isObject(body.workload) ||
    !isObject(body.results)
  ) {
    return NextResponse.json(
      { error: "Valid workload and results objects are required." },
      { status: 400 }
    );
  }

  try {
    const scenario = await prisma.scenario.create({
  data: {
    name:
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim()
        : "Untitled Scenario",
    workload: body.workload as Prisma.InputJsonObject,
    results: body.results as Prisma.InputJsonObject,
  },
});

    return NextResponse.json(scenario, { status: 201 });
  } catch (error) {
    console.error("Failed to create scenario:", error);

    return NextResponse.json(
      { error: "Failed to create scenario." },
      { status: 500 }
    );
  }
}
