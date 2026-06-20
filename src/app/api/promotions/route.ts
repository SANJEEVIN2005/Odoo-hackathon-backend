// src/app/api/promotions/route.ts

import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { CreatePromotionSchema } from "@/lib/validations";

export async function GET() {
  try {
    const promotions = await prisma.promotion.findMany({
      include: {
        product: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: promotions,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch promotions",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    const validatedData =
      CreatePromotionSchema.parse(body);

    if (validatedData.productId) {
      const product = await prisma.product.findUnique({
        where: {
          id: validatedData.productId,
        },
      });

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message: "Product not found",
          },
          { status: 404 }
        );
      }
    }

    const promotion = await prisma.promotion.create({
      data: {
        name: validatedData.name,
        promotionType:
          validatedData.promotionType,
        discountType:
          validatedData.discountType,
        discountValue:
          validatedData.discountValue,
        minimumQuantity:
          validatedData.minimumQuantity,
        minimumAmount:
          validatedData.minimumAmount,
        productId: validatedData.productId,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: promotion,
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