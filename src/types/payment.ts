export type PaymentMethod = "vietqr_payos" | "vnpay" | "momo" | "bank_transfer";
export type OrderStatus = "pending" | "completed" | "failed" | "cancelled" | "refunded";

export interface BankAccountInfo {
  bankId: string;
  bankName: string;
  accountNo: string;
  accountName: string;
}

export interface SubscriptionOrder {
  id: string;
  orderCode: number;
  userId: string;
  tier: "free" | "pro" | "vip";
  billingCycle: "monthly" | "yearly" | "lifetime";
  amountVnd: number;
  originalAmountVnd: number;
  discountAmountVnd: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentMemo: string;
  checkoutUrl?: string;
  qrCodeData?: string;
  bankAccount: BankAccountInfo;
  paymentReference?: string;
  signature?: string;
  ipAddress?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  expiresAt: string;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  orderCode: number;
  userId: string;
  amountVnd: number;
  gateway: string;
  gatewayTransactionId?: string;
  webhookSignature?: string;
  webhookPayload: Record<string, any>;
  isVerified: boolean;
  processedAt: string;
}

export interface CreateOrderRequest {
  tier?: "free" | "pro" | "vip";
  billingCycle?: "monthly" | "yearly" | "lifetime";
  paymentMethod?: PaymentMethod;
}

export interface CreateOrderResponse {
  success: boolean;
  order: SubscriptionOrder;
  qrImageUrl: string;
}

export interface PaymentWebhookPayload {
  code: string | number;
  desc?: string;
  data: {
    orderCode: number;
    amount: number;
    description: string;
    accountNumber?: string;
    reference?: string;
    transactionDateTime?: string;
    currency?: string;
    paymentLinkId?: string;
    code?: string;
    desc?: string;
    counterAccountBankId?: string;
    counterAccountBankName?: string;
    counterAccountName?: string;
    counterAccountNumber?: string;
    virtualAccountName?: string;
    virtualAccountNumber?: string;
  };
  signature?: string;
}
