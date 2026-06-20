// src/types/index.ts

export enum Role {
  ADMIN = "ADMIN",
  CASHIER = "CASHIER",
}

export enum OrderStatus {
  DRAFT = "DRAFT",
  SENT_TO_KITCHEN = "SENT_TO_KITCHEN",
  PREPARING = "PREPARING",
  COMPLETED = "COMPLETED",
  PAID = "PAID",
  CANCELLED = "CANCELLED",
}

export enum PaymentType {
  CASH = "CASH",
  CARD = "CARD",
  UPI = "UPI",
}

export enum DiscountType {
  PERCENTAGE = "PERCENTAGE",
  FIXED = "FIXED",
}

export enum PromotionType {
  PRODUCT = "PRODUCT",
  ORDER = "ORDER",
}

export enum SessionStatus {
  OPEN = "OPEN",
  CLOSED = "CLOSED",
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
}

export interface ProductDto {
  id: string;
  name: string;
  price: number;
  tax: number;
  description: string | null;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryDto {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomerDto {
  id: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItemDto {
  productId: string;
  quantity: number;
  unitPrice: number;
  taxAmount: number;
  discountAmount: number;
  lineTotal: number;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerId: string | null;
  employeeId: string;
  tableId: string | null;
  sessionId: string;

  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;

  createdAt: Date;
  updatedAt: Date;

  items: OrderItemDto[];
}

export interface CreateProductRequest {
  name: string;
  price: number;
  tax: number;
  description?: string;
  categoryId: string;
}

export interface CreateCategoryRequest {
  name: string;
  color: string;
}

export interface CreateCustomerRequest {
  name: string;
  email?: string;
  phoneNumber?: string;
}

export interface CreateOrderRequest {
  customerId?: string;
  employeeId: string;
  tableId?: string;
  sessionId: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export interface ValidateCouponRequest {
  code: string;
}

export interface KdsEventPayload {
  event:
    | "order-created"
    | "order-updated"
    | "order-preparing"
    | "order-completed"
    | "payment-started"
    | "payment-completed";

  data: unknown;
}