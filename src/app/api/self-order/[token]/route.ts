// src/app/api/self-order/[token]/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: {
    token: string;
  };
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const table = await prisma.table.findUnique({
      where: {
        qrToken: context.params.token,
      },
      include: {
        floor: true,
      },
    });

    if (!table) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid table token",
        },
        { status: 404 }
      );
    }

    const categories = await prisma.category.findMany({
      include: {
        products: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          table,
          categories,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load self ordering data",
      },
      { status: 500 }
    );
  }
}