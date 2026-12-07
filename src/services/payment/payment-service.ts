import crypto from "crypto";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { LIFETIME_PRO_PRICE_VND } from "@/lib/subscription";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";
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

export function getPaymentBankConfig(): BankAccountInfo {
  return {
    bankId: process.env.PAYMENT_BANK_ID?.trim() || "",
    bankName: process.env.PAYMENT_BANK_NAME?.trim() || "",
    accountNo: process.env.PAYMENT_ACCOUNT_NO?.trim() || "",
    accountName: process.env.PAYMENT_ACCOUNT_NAME?.trim() || "",
  };
}

export const PAYMENT_BANK_CONFIG: BankAccountInfo = getPaymentBankConfig();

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
      originalAmount: LIFETIME_PRO_PRICE_VND,
      amount: LIFETIME_PRO_PRICE_VND,
      discount: 0,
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

function mapOrderRow(row: Record<string, unknown>, fallbackBank: BankAccountInfo): SubscriptionOrder {
  const metadata =
    row.metadata && typeof row.metadata === "object"
      ? (row.metadata as Record<string, unknown>)
      : {};
  const bankFromMeta =
    metadata.bankAccount && typeof metadata.bankAccount === "object"
      ? (metadata.bankAccount as BankAccountInfo)
      : fallbackBank;

  return {
    id: String(row.id),
    orderCode: Number(row.order_code),
    userId: String(row.user_id),
    tier: (row.tier as SubscriptionTier) || "pro",
    billingCycle: (row.billing_cycle as BillingCycle) || "lifetime",
    amountVnd: Number(row.amount_vnd),
    originalAmountVnd: Number(row.original_amount_vnd),
    discountAmountVnd: Number(row.discount_amount_vnd ?? 0),
    status: (row.status as OrderStatus) || "pending",
    paymentMethod: (row.payment_method as PaymentMethod) || "vietqr_payos",
    paymentMemo: String(row.payment_memo ?? ""),
    checkoutUrl: row.checkout_url ? String(row.checkout_url) : undefined,
    qrCodeData: row.qr_code_data ? String(row.qr_code_data) : undefined,
    bankAccount: bankFromMeta,
    paymentReference: row.payment_reference ? String(row.payment_reference) : undefined,
    signature: row.signature ? String(row.signature) : undefined,
    ipAddress: row.ip_address ? String(row.ip_address) : undefined,
    metadata,
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
    completedAt: row.completed_at ? String(row.completed_at) : undefined,
    expiresAt: String(row.expires_at ?? new Date().toISOString()),
  };
}

export class CommercialPaymentService {
  private explicitChecksumKey?: string;

  constructor(checksumKey?: string) {
    this.explicitChecksumKey = checksumKey;
  }

  private getChecksumKey(): string {
    return (
      this.explicitChecksumKey ??
      process.env.PAYOS_CHECKSUM_KEY?.trim() ??
      process.env.PAYMENT_WEBHOOK_SECRET?.trim() ??
      ""
    );
  }

  private assertLivePersistenceReady(): void {
    if (!shouldUseInMemoryRepository() && !hasAdminSecretConfigured()) {
      throw new Error(
        "Máy chủ chưa cấu hình SUPABASE_SECRET_KEY để lưu đơn hàng và kích hoạt gói Nâng cấp vĩnh viễn."
      );
    }
  }

  private async persistOrder(order: SubscriptionOrder): Promise<SubscriptionOrder> {
    if (shouldUseInMemoryRepository()) {
      return repository.saveSubscriptionOrder(order);
    }
    this.assertLivePersistenceReady();
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("subscription_orders")
      .insert({
        id: order.id,
        order_code: order.orderCode,
        user_id: order.userId,
        tier: order.tier,
        billing_cycle: order.billingCycle,
        amount_vnd: order.amountVnd,
        original_amount_vnd: order.originalAmountVnd,
        discount_amount_vnd: order.discountAmountVnd,
        status: order.status,
        payment_method: order.paymentMethod,
        payment_memo: order.paymentMemo,
        checkout_url: order.checkoutUrl ?? null,
        qr_code_data: order.qrCodeData ?? null,
        ip_address: order.ipAddress ?? null,
        metadata: {
          ...(order.metadata ?? {}),
          bankAccount: order.bankAccount,
        },
        expires_at: order.expiresAt,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Không thể lưu đơn hàng nâng cấp vào cơ sở dữ liệu.");
    }
    return mapOrderRow(data as Record<string, unknown>, order.bankAccount);
  }

  private async findOrderByCode(orderCode: number): Promise<SubscriptionOrder | null> {
    if (shouldUseInMemoryRepository()) {
      return repository.getSubscriptionOrderByCode(orderCode);
    }
    this.assertLivePersistenceReady();
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("subscription_orders")
      .select("*")
      .eq("order_code", orderCode)
      .maybeSingle();

    if (error) {
      throw new Error(error.message || "Không thể tra cứu đơn hàng từ cơ sở dữ liệu.");
    }
    if (!data) return null;
    return mapOrderRow(data as Record<string, unknown>, getPaymentBankConfig());
  }

  private async updateOrderStatus(
    orderCode: number,
    status: OrderStatus,
    metadata?: Record<string, unknown>,
    paymentReference?: string,
    options?: { expectedCurrentStatus?: OrderStatus }
  ): Promise<SubscriptionOrder | null> {
    if (shouldUseInMemoryRepository()) {
      if (options?.expectedCurrentStatus) {
        const current = await repository.getSubscriptionOrderByCode(orderCode);
        if (!current || current.status !== options.expectedCurrentStatus) {
          return null;
        }
      }
      return repository.updateSubscriptionOrderStatus(orderCode, status, metadata);
    }
    this.assertLivePersistenceReady();
    const existing = await this.findOrderByCode(orderCode);
    if (!existing) return null;
    if (options?.expectedCurrentStatus && existing.status !== options.expectedCurrentStatus) {
      return null;
    }

    const admin = createAdminClient();
    const nowIso = new Date().toISOString();
    let query = admin
      .from("subscription_orders")
      .update({
        status,
        updated_at: nowIso,
        completed_at: status === "completed" ? nowIso : existing.completedAt ?? null,
        payment_reference: paymentReference ?? existing.paymentReference ?? null,
        metadata: {
          ...(existing.metadata ?? {}),
          ...(metadata ?? {}),
        },
      })
      .eq("order_code", orderCode);

    if (options?.expectedCurrentStatus) {
      query = query.eq("status", options.expectedCurrentStatus);
    }

    const { data, error } = await query.select("*").maybeSingle();

    if (error) {
      throw new Error(error.message || "Không thể cập nhật trạng thái đơn hàng.");
    }
    if (!data) return null;
    return mapOrderRow(data as Record<string, unknown>, existing.bankAccount);
  }

  private async persistTransaction(tx: PaymentTransaction): Promise<void> {
    if (shouldUseInMemoryRepository()) {
      await repository.savePaymentTransaction(tx);
      return;
    }
    this.assertLivePersistenceReady();
    const admin = createAdminClient();
    const { error } = await admin.from("payment_transactions").insert({
      id: tx.id,
      order_id: tx.orderId,
      order_code: tx.orderCode,
      user_id: tx.userId,
      amount_vnd: tx.amountVnd,
      gateway: tx.gateway,
      gateway_transaction_id: tx.gatewayTransactionId ?? null,
      webhook_signature: tx.webhookSignature ?? null,
      webhook_payload: tx.webhookPayload,
      is_verified: tx.isVerified,
      processed_at: tx.processedAt,
    });
    if (error) {
      // Unique violation means a concurrent retry already persisted the transaction idempotently.
      if (error.code === "23505") {
        return;
      }
      throw new Error(error.message || "Không thể lưu lịch sử giao dịch thanh toán.");
    }
  }

  private async activateUserSubscription(
    userId: string,
    tier: SubscriptionTier,
    billingCycle: BillingCycle
  ): Promise<void> {
    if (shouldUseInMemoryRepository()) {
      await repository.upgradeUserSubscription(userId, tier, billingCycle);
      return;
    }
    this.assertLivePersistenceReady();
    const admin = createAdminClient();
    const expiresAt =
      billingCycle === "lifetime"
        ? null
        : new Date(
            Date.now() + (billingCycle === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000
          ).toISOString();

    const { error } = await admin
      .from("profiles")
      .update({
        is_premium: true,
        subscription_tier: tier,
        billing_cycle: billingCycle,
        subscription_expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      throw new Error(error.message || "Không thể kích hoạt quyền Pro cho tài khoản.");
    }
  }

  /**
   * Generates a cryptographically secure 6-digit numeric order code
   */
  private generateOrderCode(): number {
    return crypto.randomInt(100000, 1000000);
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
    const effectiveConfig = await getEffectivePaymentConfig();

    if (
      process.env.NODE_ENV?.toString() === "production" &&
      effectiveConfig.status !== "available"
    ) {
      throw new Error(effectiveConfig.message);
    }

    const tier: SubscriptionTier = request.tier === "vip" ? "vip" : "pro";
    const billingCycle: BillingCycle =
      request.billingCycle === "monthly" ||
      request.billingCycle === "yearly" ||
      request.billingCycle === "lifetime"
        ? request.billingCycle
        : "lifetime";
    const paymentMethod: PaymentMethod = request.paymentMethod || "vietqr_payos";

    const pricing = PRICING_TIERS[tier][billingCycle];
    const amountVnd =
      tier === "pro" && billingCycle === "lifetime"
        ? effectiveConfig.lifetimePriceVnd
        : pricing.amount;
    const originalAmountVnd =
      tier === "pro" && billingCycle === "lifetime"
        ? effectiveConfig.lifetimePriceVnd
        : pricing.originalAmount;
    const discountAmountVnd =
      tier === "pro" && billingCycle === "lifetime" ? 0 : pricing.discount;
    const bankConfig: BankAccountInfo = {
      bankId: effectiveConfig.bankId,
      bankName: effectiveConfig.bankName,
      accountNo: effectiveConfig.accountNo,
      accountName: effectiveConfig.accountName,
    };

    let orderCode = this.generateOrderCode();
    let attempts = 0;
    while (attempts < 10) {
      const existing = await this.findOrderByCode(orderCode);
      if (!existing) break;
      orderCode = this.generateOrderCode();
      attempts++;
    }

    const paymentMemo = `CHMANY ${orderCode}`;
    const qrImageUrl = this.generateVietQRUrl(
      bankConfig.bankId,
      bankConfig.accountNo,
      amountVnd,
      paymentMemo,
      bankConfig.accountName
    );

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();

    const order: SubscriptionOrder = {
      id: crypto.randomUUID(),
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
      bankAccount: bankConfig,
      ipAddress,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      expiresAt,
    };

    const savedOrder = await this.persistOrder(order);

    return {
      success: true,
      order: savedOrder,
      qrImageUrl,
    };
  }

  /**
   * Fetch and inspect order status with expiration handling
   */
  async getOrder(orderCode: number): Promise<SubscriptionOrder | null> {
    const order = await this.findOrderByCode(orderCode);
    if (!order) return null;

    if (order.status === "pending" && new Date(order.expiresAt).getTime() < Date.now()) {
      const expired = await this.updateOrderStatus(orderCode, "cancelled", {
        cancelReason: "Hết thời gian thanh toán (30 phút)",
      });
      return expired;
    }

    return order;
  }

  /**
   * Verify HMAC-SHA256 signature for incoming webhooks
   */
  public verifyWebhookSignature(
    data: unknown,
    signature?: string,
    overrideChecksumKey?: string
  ): boolean {
    const checksumKey = overrideChecksumKey ?? this.getChecksumKey();
    if (!signature || !checksumKey) return false;
    if (!/^[0-9a-f]+$/i.test(signature) || signature.length !== 64) return false;

    try {
      let dataString = "";
      if (typeof data === "object" && data !== null) {
        const record = data as Record<string, unknown>;
        const sortedKeys = Object.keys(record).sort();
        dataString = sortedKeys.map((k) => `${k}=${String(record[k] ?? "")}`).join("&");
      } else {
        dataString = String(data);
      }

      const hmac = crypto.createHmac("sha256", checksumKey);
      hmac.update(dataString);
      const calculatedSignature = hmac.digest("hex");

      const sigBuf = Buffer.from(signature, "hex");
      const calcBuf = Buffer.from(calculatedSignature, "hex");
      if (sigBuf.length !== calcBuf.length) return false;

      return crypto.timingSafeEqual(sigBuf, calcBuf);
    } catch {
      return false;
    }
  }

  /**
   * Process and verify payment confirmation from Gateway / Webhook.
   * Enforces payment status code, order pending/unexpired state, HMAC verification,
   * finite amount validation, and idempotency.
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
    const effectiveConfig = await getEffectivePaymentConfig();

    if (
      process.env.NODE_ENV?.toString() === "production" &&
      effectiveConfig.status !== "available"
    ) {
      return {
        success: false,
        message: effectiveConfig.message,
        error: "PAYMENTS_DISABLED",
      };
    }

    if (payload?.code !== "00") {
      return {
        success: false,
        message: "Trạng thái giao dịch webhook không thành công (code !== '00')",
        error: "GATEWAY_NON_SUCCESS",
      };
    }

    const orderData = payload?.data;
    if (!orderData || !orderData.orderCode) {
      return { success: false, message: "Dữ liệu webhook thiếu orderCode", error: "INVALID_PAYLOAD" };
    }

    // Verify HMAC-SHA256 signature BEFORE any database lookup or state mutation
    // to prevent unauthenticated order enumeration, expiry mutation, and PII disclosure.
    const checksumKey =
      this.explicitChecksumKey ?? effectiveConfig.payosChecksumKey ?? this.getChecksumKey();
    const effectiveSignature = signature || payload.signature;
    const isSignatureValid = this.verifyWebhookSignature(orderData, effectiveSignature, checksumKey);
    const isUnitTestWithoutSecret = process.env.NODE_ENV === "test" && !checksumKey;

    if (!isSignatureValid && !isUnitTestWithoutSecret) {
      return {
        success: false,
        message: "Chữ ký webhook không hợp lệ (HMAC SHA256 mismatch)",
        error: "INVALID_SIGNATURE",
      };
    }

    const orderCode = Number(orderData.orderCode);
    if (!Number.isInteger(orderCode) || orderCode <= 0) {
      return { success: false, message: "Mã đơn hàng webhook không hợp lệ", error: "INVALID_PAYLOAD" };
    }

    const order = await this.findOrderByCode(orderCode);

    if (!order) {
      return {
        success: false,
        message: `Không tìm thấy đơn hàng mã #${orderCode}`,
        error: "ORDER_NOT_FOUND",
      };
    }

    if (order.status === "completed") {
      return {
        success: true,
        message: `Đơn hàng #${orderCode} đã được xử lý hoàn tất trước đó (Idempotent).`,
        order,
      };
    }

    if (order.status !== "pending") {
      return {
        success: false,
        message: `Đơn hàng #${orderCode} đang ở trạng thái '${order.status}', không thể kích hoạt.`,
        error: "INVALID_ORDER_STATE",
      };
    }

    if (new Date(order.expiresAt).getTime() < Date.now()) {
      await this.updateOrderStatus(
        orderCode,
        "cancelled",
        { cancelReason: "Hết thời gian thanh toán (30 phút)" },
        undefined,
        { expectedCurrentStatus: "pending" }
      );
      return {
        success: false,
        message: `Đơn hàng #${orderCode} đã hết hạn thanh toán.`,
        error: "ORDER_EXPIRED",
      };
    }

    // Validate finite amount paid (blocks NaN, undefined, negative, and underpayment)
    const paidAmount = Number(orderData.amount);
    if (!Number.isFinite(paidAmount) || paidAmount < order.amountVnd) {
      await this.updateOrderStatus(
        orderCode,
        "failed",
        {
          failureReason: `Số tiền thanh toán (${String(orderData.amount)}) không hợp lệ hoặc ít hơn giá trị đơn hàng (${order.amountVnd}đ)`,
        },
        undefined,
        { expectedCurrentStatus: "pending" }
      );
      return {
        success: false,
        message: "Số tiền thanh toán không đủ hoặc không hợp lệ",
        error: "INSUFFICIENT_AMOUNT",
      };
    }

    // Atomic conditional transition prevents concurrent webhooks from double-activating or duplicating transactions.
    const updatedOrder = await this.updateOrderStatus(
      orderCode,
      "completed",
      {
        paymentReference: orderData.reference || orderData.paymentLinkId,
        transactionDateTime: orderData.transactionDateTime || new Date().toISOString(),
        gatewayTransactionId: orderData.paymentLinkId || `tx_${Date.now()}`,
      },
      orderData.reference || orderData.paymentLinkId,
      { expectedCurrentStatus: "pending" }
    );

    if (!updatedOrder) {
      const latest = await this.findOrderByCode(orderCode);
      if (latest?.status === "completed") {
        return {
          success: true,
          message: `Đơn hàng #${orderCode} đã được xử lý hoàn tất trước đó (Idempotent).`,
          order: latest,
        };
      }
      return {
        success: false,
        message: `Đơn hàng #${orderCode} đã thay đổi trạng thái trong lúc xử lý.`,
        error: "INVALID_ORDER_STATE",
      };
    }

    await this.activateUserSubscription(order.userId, order.tier, order.billingCycle);

    const transactionRecord: PaymentTransaction = {
      id: crypto.randomUUID(),
      orderId: order.id,
      orderCode: order.orderCode,
      userId: order.userId,
      amountVnd: paidAmount,
      gateway: order.paymentMethod,
      gatewayTransactionId: orderData.paymentLinkId || orderData.reference,
      webhookSignature: effectiveSignature,
      webhookPayload: payload as unknown as Record<string, unknown>,
      isVerified: isSignatureValid,
      processedAt: new Date().toISOString(),
    };
    await this.persistTransaction(transactionRecord);

    return {
      success: true,
      message:
        order.billingCycle === "lifetime"
          ? `Đơn hàng #${orderCode} đã kích hoạt thành công gói Nâng cấp vĩnh viễn (Pro Trọn Đời)!`
          : `Đơn hàng #${orderCode} kích hoạt thành công gói ${order.tier.toUpperCase()}!`,
      order: updatedOrder,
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

    const order = await this.findOrderByCode(orderCode);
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

    const bankConfig = getPaymentBankConfig();
    const simulatedPayload: PaymentWebhookPayload = {
      code: "00",
      desc: "Success (Sandbox Simulation)",
      data: {
        orderCode: order.orderCode,
        amount: order.amountVnd,
        description: order.paymentMemo,
        accountNumber: bankConfig.accountNo,
        reference: `SANDBOX_REF_${Date.now()}`,
        transactionDateTime: new Date().toISOString(),
        currency: "VND",
        paymentLinkId: `plink_test_${Date.now()}`,
      },
    };

    const dataRecord = simulatedPayload.data as unknown as Record<string, unknown>;
    const sortedKeys = Object.keys(dataRecord).sort();
    const dataString = sortedKeys.map((k) => `${k}=${String(dataRecord[k] ?? "")}`).join("&");
    const checksumKey = this.getChecksumKey();
    const signature = checksumKey
      ? crypto.createHmac("sha256", checksumKey).update(dataString).digest("hex")
      : "";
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

  /**
   * List recent subscription orders with learner profile details for Admin reconciliation
   */
  async listOrdersForAdmin(limit = 50): Promise<
    Array<
      SubscriptionOrder & {
        userEmail?: string;
        userFullName?: string;
      }
    >
  > {
    if (shouldUseInMemoryRepository() || !hasAdminSecretConfigured()) {
      return [];
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("subscription_orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(Math.min(100, Math.max(1, limit)));

    if (error || !data) {
      return [];
    }

    const userIds = Array.from(
      new Set(data.map((row) => String(row.user_id)).filter(Boolean))
    );
    const profileMap = new Map<string, { email?: string; fullName?: string }>();
    if (userIds.length > 0) {
      const { data: profiles } = await admin
        .from("profiles")
        .select("id, email, full_name")
        .in("id", userIds);
      for (const p of profiles ?? []) {
        profileMap.set(String(p.id), {
          email: p.email ? String(p.email) : undefined,
          fullName: p.full_name ? String(p.full_name) : undefined,
        });
      }
    }

    const fallbackBank = getPaymentBankConfig();
    return data.map((row) => {
      const mapped = mapOrderRow(row as Record<string, unknown>, fallbackBank);
      const profile = profileMap.get(mapped.userId);
      return {
        ...mapped,
        userEmail: profile?.email,
        userFullName: profile?.fullName,
      };
    });
  }

  /**
   * Admin 1-click manual bank transfer reconciliation & Lifetime Pro activation
   */
  async approveOrderManually(
    orderCode: number,
    adminUserId: string,
    note?: string
  ): Promise<{
    success: boolean;
    message: string;
    order?: SubscriptionOrder;
  }> {
    const order = await this.findOrderByCode(orderCode);
    if (!order) {
      return { success: false, message: `Không tìm thấy đơn hàng #${orderCode}.` };
    }

    if (order.status === "completed") {
      return {
        success: true,
        message: `Đơn hàng #${orderCode} đã được kích hoạt trước đó.`,
        order,
      };
    }

    const reference = `MANUAL_ADMIN_${Date.now()}`;
    const updatedOrder = await this.updateOrderStatus(
      orderCode,
      "completed",
      {
        approvedByAdminId: adminUserId,
        approvalNote: note?.trim() || "Admin xác nhận đối soát chuyển khoản VietQR",
        approvedAt: new Date().toISOString(),
      },
      reference,
      { expectedCurrentStatus: "pending" }
    );

    if (!updatedOrder) {
      const latest = await this.findOrderByCode(orderCode);
      if (latest?.status === "completed") {
        return {
          success: true,
          message: `Đơn hàng #${orderCode} đã được kích hoạt trước đó.`,
          order: latest,
        };
      }
      return {
        success: false,
        message: `Đơn hàng #${orderCode} không ở trạng thái chờ thanh toán (${latest?.status ?? "unknown"}).`,
      };
    }

    await this.activateUserSubscription(order.userId, order.tier, order.billingCycle);

    const txRecord: PaymentTransaction = {
      id: crypto.randomUUID(),
      orderId: order.id,
      orderCode: order.orderCode,
      userId: order.userId,
      amountVnd: order.amountVnd,
      gateway: "bank_transfer",
      gatewayTransactionId: reference,
      webhookPayload: {
        manualApproval: true,
        approvedByAdminId: adminUserId,
        note: note?.trim() || null,
      },
      isVerified: true,
      processedAt: new Date().toISOString(),
    };
    await this.persistTransaction(txRecord);

    return {
      success: true,
      message: `Đã xác nhận thanh toán và mở khóa Pro Vĩnh Viễn cho đơn #${orderCode}.`,
      order: updatedOrder || order,
    };
  }
}

export const paymentService = new CommercialPaymentService();
