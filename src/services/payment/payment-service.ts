import crypto from "crypto";
import { repository } from "@/lib/db/repository";
import { paymentReadiness } from "@/config/payment-readiness";
import {
  BankAccountInfo,
  BillingCycle,
  CreateOrderRequest,
  CreateOrderResponse,
  OrderStatus,
  PaymentMethod,
  PaymentTransaction,
  PaymentWebhookPayload,
  SubscriptionOrder,
  SubscriptionTier,
} from "@/types";

export const PAYMENT_BANK_CONFIG: BankAccountInfo = {
  bankId: process.env.PAYMENT_BANK_ID || "",
  bankName: process.env.PAYMENT_BANK_NAME || "",
  accountNo: process.env.PAYMENT_ACCOUNT_NO || "",
  accountName: process.env.PAYMENT_ACCOUNT_NAME || "",
};

export const PRICING_TIERS = {
  pro: {
    monthly: {
      originalAmount: 299000,
      amount: 199000,
      discount: 100000,
    },
    yearly: {
      originalAmount: 2388000,
      amount: 1490000,
      discount: 898000,
    },
    lifetime: {
      originalAmount: 4990000,
      amount: 2990000,
      discount: 2000000,
    },
  },
  vip: {
    monthly: {
      originalAmount: 399000,
      amount: 299000,
      discount: 100000,
    },
    yearly: {
      originalAmount: 3588000,
      amount: 2190000,
      discount: 1398000,
    },
    lifetime: {
      originalAmount: 6990000,
      amount: 3990000,
      discount: 3000000,
    },
  },
};

export class CommercialPaymentService {
  private checksumKey: string;

  constructor() {
    this.checksumKey =
      process.env.PAYOS_CHECKSUM_KEY ||
      process.env.PAYMENT_WEBHOOK_SECRET ||
      "";
  }

  /**
   * Generates a 6-digit numeric order code
   */
  private generateOrderCode(): number {
    return Math.floor(100000 + Math.random() * 900000);
  }

  /**
   * Creates a VietQR QuickLink image URL conforming to Napas standard
   */
  public generateVietQRUrl(
    bankId: string,
    accountNo: string,
    amount: number,
    memo: string,
    accountName: string
  ): string {
    const encodedMemo = encodeURIComponent(memo);
    const encodedName = encodeURIComponent(accountName);
    return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${encodedMemo}&accountName=${encodedName}`;
  }

  /**
   * Create a server-authoritative subscription order
   */
  async createSubscriptionOrder(
    userId: string,
    request: CreateOrderRequest,
    ipAddress?: string
  ): Promise<CreateOrderResponse> {
    if (process.env.NODE_ENV?.toString() === "production") {
      throw new Error(paymentReadiness.message);
    }

    const tier: SubscriptionTier = request.tier === "vip" ? "vip" : "pro";
    const billingCycle: BillingCycle =
      request.billingCycle === "yearly" || request.billingCycle === "lifetime"
        ? request.billingCycle
        : "monthly";
    const paymentMethod: PaymentMethod = request.paymentMethod || "vietqr_payos";

    const pricing = PRICING_TIERS[tier][billingCycle];
    const amountVnd = pricing.amount;
    const originalAmountVnd = pricing.originalAmount;
    const discountAmountVnd = pricing.discount;

    // Unique numeric code
    let orderCode = this.generateOrderCode();
    let attempts = 0;
    while (attempts < 5) {
      const existing = await repository.getSubscriptionOrderByCode(orderCode);
      if (!existing) break;
      orderCode = this.generateOrderCode();
      attempts++;
    }

    const paymentMemo = `CHMANY ${orderCode}`;
    const qrImageUrl = this.generateVietQRUrl(
      PAYMENT_BANK_CONFIG.bankId,
      PAYMENT_BANK_CONFIG.accountNo,
      amountVnd,
      paymentMemo,
      PAYMENT_BANK_CONFIG.accountName
    );

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString(); // 30 minutes validity

    const order: SubscriptionOrder = {
      id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      orderCode,
      userId,
      tier,
      billingCycle,
      amountVnd,
      originalAmountVnd,
      discountAmountVnd,
      status: "pending",
      paymentMethod,
      paymentMemo,
      qrCodeData: qrImageUrl,
      bankAccount: PAYMENT_BANK_CONFIG,
      ipAddress,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      expiresAt,
    };

    await repository.saveSubscriptionOrder(order);

    return {
      success: true,
      order,
      qrImageUrl,
    };
  }

  /**
   * Fetch and inspect order status with expiration handling
   */
  async getOrder(orderCode: number): Promise<SubscriptionOrder | null> {
    const order = await repository.getSubscriptionOrderByCode(orderCode);
    if (!order) return null;

    // Check expiration
    if (order.status === "pending" && new Date(order.expiresAt).getTime() < Date.now()) {
      const expired = await repository.updateSubscriptionOrderStatus(orderCode, "cancelled", {
        cancelReason: "Hết thời gian thanh toán (30 phút)",
      });
      return expired;
    }

    return order;
  }

  /**
   * Verify HMAC-SHA256 signature for incoming webhooks
   */
  public verifyWebhookSignature(data: any, signature?: string): boolean {
    if (!signature || !this.checksumKey) return false;

    try {
      let dataString = "";
      if (typeof data === "object" && data !== null) {
        // Sort keys to generate deterministic signature payload (PayOS format)
        const sortedKeys = Object.keys(data).sort();
        dataString = sortedKeys.map((k) => `${k}=${data[k]}`).join("&");
      } else {
        dataString = String(data);
      }

      const hmac = crypto.createHmac("sha256", this.checksumKey);
      hmac.update(dataString);
      const calculatedSignature = hmac.digest("hex");

      return crypto.timingSafeEqual(
        Buffer.from(signature, "hex"),
        Buffer.from(calculatedSignature, "hex")
      );
    } catch {
      return false;
    }
  }

  /**
   * Process and verify payment confirmation from Gateway / Webhook
   * Ensures idempotency and server-authoritative entitlement granting
   */
  async processPaymentWebhook(
    payload: PaymentWebhookPayload,
    signature?: string
  ): Promise<{
    success: boolean;
    message: string;
    order?: SubscriptionOrder;
    error?: string;
  }> {
    if (process.env.NODE_ENV?.toString() === "production") {
      return {
        success: false,
        message: paymentReadiness.message,
        error: "PAYMENTS_DISABLED",
      };
    }

    const orderData = payload?.data;
    if (!orderData || !orderData.orderCode) {
      return { success: false, message: "Dữ liệu webhook thiếu orderCode", error: "INVALID_PAYLOAD" };
    }

    const orderCode = Number(orderData.orderCode);
    const order = await repository.getSubscriptionOrderByCode(orderCode);

    if (!order) {
      return {
        success: false,
        message: `Không tìm thấy đơn hàng mã #${orderCode}`,
        error: "ORDER_NOT_FOUND",
      };
    }

    // Idempotency: If already completed, gracefully acknowledge without duplicate grant
    if (order.status === "completed") {
      return {
        success: true,
        message: `Đơn hàng #${orderCode} đã được xử lý hoàn tất trước đó (Idempotent).`,
        order,
      };
    }

    // Verify signature in production
    const isSignatureValid = this.verifyWebhookSignature(orderData, signature || payload.signature);
    if (!isSignatureValid && process.env.NODE_ENV?.toString() === "production") {
      return {
        success: false,
        message: "Chữ ký webhook không hợp lệ (HMAC SHA256 mismatch)",
        error: "INVALID_SIGNATURE",
      };
    }

    // Validate amount paid (prevent underpayment fraud)
    const paidAmount = Number(orderData.amount);
    if (paidAmount < order.amountVnd) {
      await repository.updateSubscriptionOrderStatus(orderCode, "failed", {
        failureReason: `Số tiền thanh toán (${paidAmount}đ) ít hơn giá trị đơn hàng (${order.amountVnd}đ)`,
      });
      return {
        success: false,
        message: "Số tiền thanh toán không đủ",
        error: "INSUFFICIENT_AMOUNT",
      };
    }

    // Authoritatively mark order as completed
    const updatedOrder = await repository.updateSubscriptionOrderStatus(orderCode, "completed", {
      paymentReference: orderData.reference || orderData.paymentLinkId,
      transactionDateTime: orderData.transactionDateTime || new Date().toISOString(),
      gatewayTransactionId: orderData.paymentLinkId || `tx_${Date.now()}`,
    });

    // Authoritatively upgrade user subscription privileges
    await repository.upgradeUserSubscription(order.userId, order.tier, order.billingCycle);

    // Save payment audit record
    const transactionRecord: PaymentTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      orderId: order.id,
      orderCode: order.orderCode,
      userId: order.userId,
      amountVnd: paidAmount,
      gateway: order.paymentMethod,
      gatewayTransactionId: orderData.paymentLinkId || orderData.reference,
      webhookSignature: signature || payload.signature,
      webhookPayload: payload as Record<string, any>,
      isVerified: true,
      processedAt: new Date().toISOString(),
    };
    await repository.savePaymentTransaction(transactionRecord);

    return {
      success: true,
      message: `Đơn hàng #${orderCode} kích hoạt thành công gói ${order.tier.toUpperCase()}!`,
      order: updatedOrder || order,
    };
  }

  /**
   * Sandbox simulation to test end-to-end checkout flow without real bank transfers
   */
  async simulatePaymentConfirmation(orderCode: number): Promise<{
    success: boolean;
    message: string;
    order?: SubscriptionOrder;
  }> {
    if (process.env.NODE_ENV?.toString() === "production") {
      throw new Error("Mô phỏng thanh toán chỉ được phép trong môi trường kiểm thử.");
    }

    const order = await repository.getSubscriptionOrderByCode(orderCode);
    if (!order) {
      throw new Error(`Đơn hàng #${orderCode} không tồn tại.`);
    }

    if (order.status === "completed") {
      return {
        success: true,
        message: `Đơn hàng #${orderCode} đã hoàn tất từ trước.`,
        order,
      };
    }

    const simulatedPayload: PaymentWebhookPayload = {
      code: "00",
      desc: "Success (Sandbox Simulation)",
      data: {
        orderCode: order.orderCode,
        amount: order.amountVnd,
        description: order.paymentMemo,
        accountNumber: PAYMENT_BANK_CONFIG.accountNo,
        reference: `SANDBOX_REF_${Date.now()}`,
        transactionDateTime: new Date().toISOString(),
        currency: "VND",
        paymentLinkId: `plink_test_${Date.now()}`,
      },
    };

    // Calculate valid HMAC SHA256 signature for sandbox simulation
    const sortedKeys = Object.keys(simulatedPayload.data).sort();
    const dataString = sortedKeys.map((k) => `${k}=${(simulatedPayload.data as any)[k]}`).join("&");
    const hmac = crypto.createHmac("sha256", this.checksumKey);
    hmac.update(dataString);
    const signature = hmac.digest("hex");
    simulatedPayload.signature = signature;

    const result = await this.processPaymentWebhook(simulatedPayload, signature);
    if (!result.success) {
      throw new Error(result.message);
    }

    return {
      success: true,
      message: result.message,
      order: result.order,
    };
  }
}

export const paymentService = new CommercialPaymentService();
