// src/app/api/reports/route.ts

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      totalPayments,
      orders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.customer.count(),
      prisma.product.count(),
      prisma.payment.count(),

      prisma.order.findMany({
        select: {
          totalAmount: true,
        },
      }),
    ]);

    const totalRevenue = orders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          totalOrders,
          totalCustomers,
          totalProducts,
          totalPayments,
          totalRevenue,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to generate reports",
      },
      { status: 500 }
    );
  }
}