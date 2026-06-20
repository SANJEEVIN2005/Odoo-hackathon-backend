// src/app/api/employees/route.ts

import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { CreateEmployeeSchema } from "@/lib/validations";

export async function GET() {
  try {
    const employees = await prisma.employee.findMany({
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: employees,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch employees",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      CreateEmployeeSchema.parse(body);

    const existingUser =
      await prisma.user.findUnique({
        where: {
          email: validatedData.email,
        },
      });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already exists",
        },
        { status: 400 }
      );
    }

    const passwordHash = await hash(
      validatedData.password,
      10
    );

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        passwordHash,
        role: "CASHIER",
      },
    });

    const employee =
      await prisma.employee.create({
        data: {
          userId: user.id,
        },
        include: {
          user: true,
        },
      });

    return NextResponse.json(
      {
        success: true,
        data: employee,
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