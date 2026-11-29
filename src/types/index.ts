export type Role = "CUSTOMER" | "ADMIN";

export type Category = "CAKE" | "CUPCAKE" | "SWEET_TEA" | "DONUT";

export type OrderStatus = "PENDING" | "ACCEPTED" | "DISPATCHED" | "CANCELLED";

export type MenuProduct = {
  id: string;
  name: string;
  description: string | null;
  category: Category;
  priceCents: number;
  imagePath: string | null;
};

export type DeliveryDetails = {
  name: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  notes: string;
};

export type CreateOrderInput = {
  items: { productId: string; quantity: number }[];
  delivery: DeliveryDetails;
};

export type CreatedOrder = {
  id: string;
  referenceCode: string;
  totalCents: number;
  status: OrderStatus;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
};

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  phone: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type AuthResponse = { user: AuthUser } | { error: string };

export type UpdateProfileInput = {
  name: string;
  phone: string;
};

export type ContactTopic =
  | "GENERAL"
  | "ORDER_ISSUE"
  | "DELIVERY_PROBLEM"
  | "FEEDBACK"
  | "WHOLESALE"
  | "OTHER";

export type ContactSubmissionInput = {
  name: string;
  email: string;
  topic: ContactTopic;
  orderCode: string | null;
  message: string;
  website?: string;
};

export type ContactSubmission = ContactSubmissionInput & {
  id: string;
  createdAt: Date;
};

export type AdminOrder = {
  id: string;
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  totalCents: number;
  createdAt: Date;
};
