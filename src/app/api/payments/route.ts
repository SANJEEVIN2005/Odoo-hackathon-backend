// src/app/api/payments/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { CreatePaymentSchema } from "@/lib/validations";

export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        order: true,
        paymentMethod: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: payments,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch payments",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      CreatePaymentSchema.parse(body);

    const order = await prisma.order.findUnique({
      where: {
        id: validatedData.orderId,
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

    const paymentMethod =
      await prisma.paymentMethod.findFirst({
        where: {
          type: validatedData.paymentType,
          isEnabled: true,
        },
      });

    if (!paymentMethod) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment method not found",
        },
        { status: 404 }
      );
    }

    const payment = await prisma.payment.create({
      data: {
        orderId: validatedData.orderId,
        paymentMethodId: paymentMethod.id,
        amount: validatedData.amount,
        transactionRef:
          validatedData.transactionRef,
      },
      include: {
        paymentMethod: true,
      },
    });

    await prisma.order.update({
      where: {
        id: validatedData.orderId,
      },
      data: {
        status: "PAID",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: payment,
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