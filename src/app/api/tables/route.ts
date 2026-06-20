// src/app/api/tables/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { CreateTableSchema } from "@/lib/validations";

export async function GET() {
  try {
    const tables = await prisma.table.findMany({
      include: {
        floor: true,
      },
      orderBy: {
        tableNumber: "asc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: tables,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch tables",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      CreateTableSchema.parse(body);

    const floor = await prisma.floor.findUnique({
      where: {
        id: validatedData.floorId,
      },
    });

    if (!floor) {
      return NextResponse.json(
        {
          success: false,
          message: "Floor not found",
        },
        { status: 404 }
      );
    }

    const table = await prisma.table.create({
      data: {
        tableNumber: validatedData.tableNumber,
        seats: validatedData.seats,
        floorId: validatedData.floorId,
        qrToken: crypto.randomUUID(),
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: table,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Invalid request",
      },
      { status: 400 }
    );
  }
}