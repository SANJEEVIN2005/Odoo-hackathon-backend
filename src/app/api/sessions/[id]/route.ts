// src/app/api/sessions/[id]/route.ts

import { NextRequest, NextResponse } from "next/server";
import { SessionStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await prisma.session.findUnique({
      where: {
        id: context.params.id,
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        orders: true,
      },
    });

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Session not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: session,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch session",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await prisma.session.findUnique({
      where: {
        id: context.params.id,
      },
    });

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Session not found",
        },
        { status: 404 }
      );
    }

    const closedSession =
      await prisma.session.update({
        where: {
          id: context.params.id,
        },
        data: {
          status: SessionStatus.CLOSED,
          closedAt: new Date(),
        },
      });

    return NextResponse.json(
      {
        success: true,
        data: closedSession,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to close session",
      },
      { status: 500 }
    );
  }
}