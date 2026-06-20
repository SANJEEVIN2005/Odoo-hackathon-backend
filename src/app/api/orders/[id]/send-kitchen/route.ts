// src/app/api/orders/[id]/send-kitchen/route.ts

import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const order = await prisma.order.findUnique({
      where: {
        id: context.params.id,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found",
        },
        { status: 404 }
      );
    }

    const updatedOrder =
      await prisma.order.update({
        where: {
          id: context.params.id,
        },
        data: {
          status: OrderStatus.SENT_TO_KITCHEN,
        },
      });

    return NextResponse.json(
      {
        success: true,
        data: updatedOrder,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to send order to kitchen",
      },
      { status: 500 }
    );
  }
}
