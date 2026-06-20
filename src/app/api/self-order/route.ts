// src/app/api/self-order/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { SelfOrderSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      SelfOrderSchema.parse(body);

    const table = await prisma.table.findUnique({
      where: {
        qrToken: validatedData.tableToken,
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

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: validatedData.items.map(
            (item) => item.productId
          ),
        },
      },
    });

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

        subtotal += unitPrice * item.quantity;
        taxAmount += itemTax * item.quantity;

        return {
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
          taxAmount: itemTax * item.quantity,
          discountAmount: 0,
          lineTotal:
            (unitPrice + itemTax) *
            item.quantity,
        };
      }
    );

    const customer = await prisma.customer.create({
      data: {
        name: validatedData.customerName,
      },
    });

    const order = await prisma.order.create({
      data: {
        orderNumber: `QR-${Date.now()}`,

        customerId: customer.id,

        tableId: table.id,

        employeeId: (
          await prisma.employee.findFirst()
        )?.id as string,

        sessionId: (
          await prisma.session.findFirst()
        )?.id as string,

        subtotal,
        taxAmount,
        discountAmount: 0,
        totalAmount: subtotal + taxAmount,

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
        message: "Failed to create self order",
      },
      { status: 400 }
    );
  }
}