// src/app/api/coupons/validate/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { ValidateCouponSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      ValidateCouponSchema.parse(body);

    const coupon = await prisma.coupon.findUnique({
      where: {
        code: validatedData.code,
      },
    });

    if (!coupon) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid coupon",
        },
        { status: 404 }
      );
    }

    if (!coupon.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Coupon inactive",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: coupon,
      },
      { status: 200 }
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