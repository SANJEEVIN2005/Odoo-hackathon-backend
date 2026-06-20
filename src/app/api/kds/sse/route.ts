// src/app/api/kds/sse/route.ts

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendOrders = async () => {
        try {
          const orders = await prisma.order.findMany({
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
              createdAt: "desc",
            },
          });

          controller.enqueue(
            encoder.encode(
              `event: order-updated\n` +
                `data: ${JSON.stringify(orders)}\n\n`
            )
          );
        } catch (error) {
          console.error(error);
        }
      };

      await sendOrders();

      const interval = setInterval(sendOrders, 3000);

      return () => {
        clearInterval(interval);
      };
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
