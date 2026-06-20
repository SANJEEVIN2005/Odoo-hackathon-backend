// src/app/api/coupons/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { CreateCouponSchema } from "@/lib/validations";

export async function GET() {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: coupons,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch coupons",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      CreateCouponSchema.parse(body);

    const existingCoupon =
      await prisma.coupon.findUnique({
        where: {
          code: validatedData.code,
        },
      });

    if (existingCoupon) {
      return NextResponse.json(
        {
          success: false,
          message: "Coupon already exists",
        },
        { status: 400 }
      );
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: validatedData.code,
        discountType:
          validatedData.discountType,
        discountValue:
          validatedData.discountValue,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: coupon,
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