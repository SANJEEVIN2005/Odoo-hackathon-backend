// src/app/api/kds/route.ts

import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      where: {
        status: {
          in: [
            OrderStatus.SENT_TO_KITCHEN,
            OrderStatus.PREPARING,
          ],
        },
      },
      include: {
        table: true,
        customer: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: orders,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch kitchen orders",
      },
      { status: 500 }
    );
  }
}