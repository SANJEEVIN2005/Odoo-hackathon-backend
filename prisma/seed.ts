// prisma/seed.ts

import { hash } from "bcryptjs";
import { PrismaClient, PaymentType, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("admin123", 10);

  const adminUser = await prisma.user.upsert({
    where: {
      email: "admin@odocafe.com",
    },
    update: {},
    create: {
      name: "Admin",
      email: "admin@odocafe.com",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.paymentMethod.upsert({
    where: {
      id: "cash-method",
    },
    update: {},
    create: {
      id: "cash-method",
      name: "Cash",
      type: PaymentType.CASH,
      isEnabled: true,
    },
  });

  await prisma.paymentMethod.upsert({
    where: {
      id: "card-method",
    },
    update: {},
    create: {
      id: "card-method",
      name: "Card",
      type: PaymentType.CARD,
      isEnabled: true,
    },
  });

  await prisma.paymentMethod.upsert({
    where: {
      id: "upi-method",
    },
    update: {},
    create: {
      id: "upi-method",
      name: "UPI",
      type: PaymentType.UPI,
      isEnabled: true,
      upiId: "cafe@ybl",
    },
  });

  const floor = await prisma.floor.upsert({
    where: {
      id: "main-floor",
    },
    update: {},
    create: {
      id: "main-floor",
      name: "Main Floor",
    },
  });

  for (let i = 1; i <= 10; i++) {
    await prisma.table.upsert({
      where: {
        id: `table-${i}`,
      },
      update: {},
      create: {
        id: `table-${i}`,
        tableNumber: `${i}`,
        seats: 4,
        floorId: floor.id,
        qrToken: `table-token-${i}`,
      },
    });
  }

  console.log("✅ Seed completed");
  console.log("Admin Email: admin@odocafe.com");
  console.log("Admin Password: admin123");
  console.log("Admin ID:", adminUser.id);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

  