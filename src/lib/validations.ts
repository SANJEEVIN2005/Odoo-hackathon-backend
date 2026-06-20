import { z } from "zod";

/* =========================
   Product
========================= */

export const CreateProductSchema = z.object({
  name: z.string().min(1).max(100),
  price: z.number().positive(),
  tax: z.number().min(0),
  description: z.string().optional(),
  categoryId: z.string().min(1),
});

export const UpdateProductSchema = CreateProductSchema.partial();

/* =========================
   Category
========================= */

export const CreateCategorySchema = z.object({
  name: z.string().min(1).max(100),
  color: z.string().min(1),
});

export const UpdateCategorySchema = CreateCategorySchema.partial();

/* =========================
   Customer
========================= */

export const CreateCustomerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().optional(),
  phoneNumber: z.string().optional(),
});

export const UpdateCustomerSchema = CreateCustomerSchema.partial();

/* =========================
   Employee
========================= */

export const CreateEmployeeSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export const UpdateEmployeeSchema = CreateEmployeeSchema.partial();

/* =========================
   Floor
========================= */

export const CreateFloorSchema = z.object({
  name: z.string().min(1),
});

export const UpdateFloorSchema = CreateFloorSchema.partial();

/* =========================
   Table
========================= */

export const CreateTableSchema = z.object({
  tableNumber: z.string().min(1),
  seats: z.number().int().positive(),
  floorId: z.string().min(1),
});

export const UpdateTableSchema = CreateTableSchema.partial();

/* =========================
   Coupon
========================= */

export const CreateCouponSchema = z.object({
  code: z.string().min(1),

  discountType: z.enum([
    "PERCENTAGE",
    "FIXED",
  ]),

  discountValue: z.number().positive(),
});

export const ValidateCouponSchema = z.object({
  code: z.string().min(1),
});

/* =========================
   Promotion
========================= */

export const CreatePromotionSchema = z.object({
  name: z.string().min(1),

  promotionType: z.enum([
    "PRODUCT",
    "ORDER",
  ]),

  discountType: z.enum([
    "PERCENTAGE",
    "FIXED",
  ]),

  discountValue: z.number().positive(),

  minimumQuantity: z.number().optional(),
  minimumAmount: z.number().optional(),

  productId: z.string().optional(),
});

export const UpdatePromotionSchema =
  CreatePromotionSchema.partial();

/* =========================
   Session
========================= */

export const CreateSessionSchema = z.object({
  employeeId: z.string().min(1),
  openingAmount: z.number().optional(),
});

/* =========================
   Order
========================= */

export const CreateOrderSchema = z.object({
  customerId: z.string().optional(),
  employeeId: z.string(),
  tableId: z.string().optional(),
  sessionId: z.string(),

  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

/* =========================
   Payment
========================= */

export const CreatePaymentSchema = z.object({
  orderId: z.string(),

  paymentType: z.enum([
    "CASH",
    "CARD",
    "UPI",
  ]),

  amount: z.number().positive(),

  transactionRef: z.string().optional(),
});

/* =========================
   Self Order
========================= */

export const SelfOrderSchema = z.object({
  tableToken: z.string(),

  customerName: z.string(),

  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().positive(),
    })
  ),
});