// src/app/api/orders/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { CreateOrderSchema } from "@/lib/validations";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        customer: true,
        employee: {
          include: {
            user: true,
          },
        },
        table: true,
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
      },
      orderBy: {
        createdAt: "desc",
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
        message: "Failed to fetch orders",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      CreateOrderSchema.parse(body);

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: validatedData.items.map(
            (item) => item.productId
          ),
        },
      },
    });

    if (products.length !== validatedData.items.length) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more products not found",
        },
        { status: 404 }
      );
    }

    let subtotal = 0;
    let taxAmount = 0;

    const orderItemsData = validatedData.items.map(
      (item) => {
        const product = products.find(
          (p) => p.id === item.productId
        );

        if (!product) {
          throw new Error("Product not found");
        }

        const unitPrice = Number(product.price);
        const itemTax =
          (unitPrice * Number(product.tax)) / 100;

        const lineTotal =
          (unitPrice + itemTax) * item.quantity;

        subtotal += unitPrice * item.quantity;
        taxAmount += itemTax * item.quantity;

        return {
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
          taxAmount: itemTax * item.quantity,
          discountAmount: 0,
          lineTotal,
        };
      }
    );

    const totalAmount = subtotal + taxAmount;

    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}`,

        customerId:
          validatedData.customerId,

        employeeId:
          validatedData.employeeId,

        tableId:
          validatedData.tableId,

        sessionId:
          validatedData.sessionId,

        subtotal,
        taxAmount,
        discountAmount: 0,
        totalAmount,

        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create order",
      },
      { status: 400 }
    );
  }
}