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
  SUPPORTED_PAYMENT_METHODS,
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
    const rawMethod = request.paymentMethod ?? "vietqr_payos";
    if (!(SUPPORTED_PAYMENT_METHODS as readonly string[]).includes(rawMethod)) {
      throw new Error(
        `Phương thức thanh toán '${String(rawMethod)}' chưa được tích hợp. Hiện chỉ hỗ trợ VietQR/PayOS và chuyển khoản ngân hàng.`
      );
    }
    const paymentMethod: PaymentMethod = rawMethod;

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
   * Executes order completion, Pro subscription activation, and transaction archival
   * atomically. On Supabase live DB, runs inside a single ACID PostgreSQL RPC
   * (`complete_subscription_order_atomic`) with row-level `FOR UPDATE` locking.
   * In test/in-memory mode, uses an explicit `processing` -> `completed` /
   * `activation_failed` state machine so partial failures remain safely retryable.
   */
  private async completeOrderAtomically(params: {
    orderCode: number;
    paidAmountVnd: number;
    gateway: string;
    paymentReference?: string;
    gatewayTransactionId?: string;
    webhookSignature?: string;
    webhookPayload: Record<string, unknown>;
    isVerified: boolean;
    orderMetadata: Record<string, unknown>;
    enforceExpiry: boolean;
    successMessageBuilder: (order: SubscriptionOrder) => string;
  }): Promise<{
    success: boolean;
    message: string;
    order?: SubscriptionOrder;
    error?: string;
  }> {
    if (!shouldUseInMemoryRepository()) {
      this.assertLivePersistenceReady();
      const admin = createAdminClient();
      const { data: rpcData, error: rpcError } = await admin.rpc(
        "complete_subscription_order_atomic",
        {
          p_order_code: params.orderCode,
          p_paid_amount_vnd: params.paidAmountVnd,
          p_gateway: params.gateway,
          p_payment_reference: params.paymentReference ?? null,
          p_gateway_transaction_id: params.gatewayTransactionId ?? null,
          p_webhook_signature: params.webhookSignature ?? null,
          p_webhook_payload: params.webhookPayload,
          p_is_verified: params.isVerified,
          p_order_metadata: params.orderMetadata,
          p_enforce_expiry: params.enforceExpiry,
        }
      );

      if (rpcError) {
        return {
          success: false,
          message:
            rpcError.message ||
            `Kích hoạt quyền Pro cho đơn #${params.orderCode} tạm thời thất bại. Giao dịch sẽ được thử lại an toàn.`,
          error: "ACTIVATION_FAILED",
        };
      }

      const result = (rpcData && typeof rpcData === "object"
        ? rpcData
        : {}) as Record<string, unknown>;
      const outcome = String(result.outcome ?? "");

      if (outcome === "order_not_found") {
        return {
          success: false,
          message: `Không tìm thấy đơn hàng mã #${params.orderCode}`,
          error: "ORDER_NOT_FOUND",
        };
      }

      if (outcome === "already_completed") {
        const latest = await this.findOrderByCode(params.orderCode);
        return {
          success: true,
          message: `Đơn hàng #${params.orderCode} đã được xử lý hoàn tất trước đó (Idempotent).`,
          order: latest ?? undefined,
        };
      }

      if (outcome === "invalid_state") {
        return {
          success: false,
          message: `Đơn hàng #${params.orderCode} đang ở trạng thái '${String(result.current_status ?? "unknown")}', không thể kích hoạt.`,
          error: "INVALID_ORDER_STATE",
        };
      }

      if (outcome === "expired") {
        return {
          success: false,
          message: `Đơn hàng #${params.orderCode} đã hết hạn thanh toán.`,
          error: "ORDER_EXPIRED",
        };
      }

      if (outcome === "insufficient_amount") {
        return {
          success: false,
          message: "Số tiền thanh toán không đủ hoặc không hợp lệ",
          error: "INSUFFICIENT_AMOUNT",
        };
      }

      if (outcome === "completed") {
        const completedOrder = await this.findOrderByCode(params.orderCode);
        return {
          success: true,
          message: completedOrder
            ? params.successMessageBuilder(completedOrder)
            : `Đơn hàng #${params.orderCode} đã kích hoạt thành công!`,
          order: completedOrder ?? undefined,
        };
      }

      return {
        success: false,
        message: `Kết quả xử lý đơn hàng #${params.orderCode} không xác định.`,
        error: "ACTIVATION_FAILED",
      };
    }

    // In-memory / unit-test transactional state machine (supports safe retry after activation_failed)
    const order = await this.findOrderByCode(params.orderCode);
    if (!order) {
      return {
        success: false,
        message: `Không tìm thấy đơn hàng mã #${params.orderCode}`,
        error: "ORDER_NOT_FOUND",
      };
    }

    if (order.status === "completed") {
      return {
        success: true,
        message: `Đơn hàng #${params.orderCode} đã được xử lý hoàn tất trước đó (Idempotent).`,
        order,
      };
    }

    if (order.status !== "pending" && order.status !== "activation_failed") {
      return {
        success: false,
        message: `Đơn hàng #${params.orderCode} đang ở trạng thái '${order.status}', không thể kích hoạt.`,
        error: "INVALID_ORDER_STATE",
      };
    }

    if (
      params.enforceExpiry &&
      order.status === "pending" &&
      new Date(order.expiresAt).getTime() < Date.now()
    ) {
      await this.updateOrderStatus(
        params.orderCode,
        "cancelled",
        { cancelReason: "Hết thời gian thanh toán (30 phút)" },
        undefined,
        { expectedCurrentStatus: "pending" }
      );
      return {
        success: false,
        message: `Đơn hàng #${params.orderCode} đã hết hạn thanh toán.`,
        error: "ORDER_EXPIRED",
      };
    }

    if (!Number.isFinite(params.paidAmountVnd) || params.paidAmountVnd < order.amountVnd) {
      await this.updateOrderStatus(
        params.orderCode,
        "failed",
        {
          failureReason: `Số tiền thanh toán (${String(params.paidAmountVnd)}) không hợp lệ hoặc ít hơn giá trị đơn hàng (${order.amountVnd}đ)`,
        },
        undefined,
        { expectedCurrentStatus: order.status }
      );
      return {
        success: false,
        message: "Số tiền thanh toán không đủ hoặc không hợp lệ",
        error: "INSUFFICIENT_AMOUNT",
      };
    }

    // Acquire exclusive in-flight processing lock (never marks completed before activation succeeds)
    const lockedOrder = await this.updateOrderStatus(
      params.orderCode,
      "processing",
      params.orderMetadata,
      params.paymentReference,
      { expectedCurrentStatus: order.status }
    );

    if (!lockedOrder) {
      const latest = await this.findOrderByCode(params.orderCode);
      if (latest?.status === "completed") {
        return {
          success: true,
          message: `Đơn hàng #${params.orderCode} đã được xử lý hoàn tất trước đó (Idempotent).`,
          order: latest,
        };
      }
      return {
        success: false,
        message: `Đơn hàng #${params.orderCode} đang được xử lý hoặc đã thay đổi trạng thái.`,
        error: "INVALID_ORDER_STATE",
      };
    }

    try {
      await this.activateUserSubscription(order.userId, order.tier, order.billingCycle);

      const transactionRecord: PaymentTransaction = {
        id: crypto.randomUUID(),
        orderId: order.id,
        orderCode: order.orderCode,
        userId: order.userId,
        amountVnd: params.paidAmountVnd,
        gateway: params.gateway,
        gatewayTransactionId: params.gatewayTransactionId,
        webhookSignature: params.webhookSignature,
        webhookPayload: params.webhookPayload,
        isVerified: params.isVerified,
        processedAt: new Date().toISOString(),
      };
      await this.persistTransaction(transactionRecord);

      const completedOrder = await this.updateOrderStatus(
        params.orderCode,
        "completed",
        {
          ...params.orderMetadata,
          activationRecoveredFromFailure: order.status === "activation_failed",
        },
        params.paymentReference,
        { expectedCurrentStatus: "processing" }
      );

      if (!completedOrder) {
        throw new Error("Không thể hoàn tất chuyển trạng thái đơn hàng sang completed.");
      }

      return {
        success: true,
        message: params.successMessageBuilder(completedOrder),
        order: completedOrder,
      };
    } catch (activationErr: unknown) {
      const errMessage =
        activationErr instanceof Error
          ? activationErr.message
          : "Lỗi kích hoạt quyền Pro hoặc lưu lịch sử giao dịch.";
      await this.updateOrderStatus(
        params.orderCode,
        "activation_failed",
        {
          ...params.orderMetadata,
          lastActivationError: errMessage,
          lastActivationFailedAt: new Date().toISOString(),
        },
        params.paymentReference,
        { expectedCurrentStatus: "processing" }
      );
      return {
        success: false,
        message: `Đơn hàng #${params.orderCode} chưa hoàn tất kích hoạt quyền Pro (${errMessage}). Có thể thử lại webhook an toàn.`,
        error: "ACTIVATION_FAILED",
      };
    }
  }

  /**
   * Process and verify payment confirmation from Gateway / Webhook.
   * Enforces payment status code, HMAC verification, finite amount validation,
   * atomic order/entitlement/transaction commitment, and idempotency.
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

    const paidAmount = Number(orderData.amount);
    if (!Number.isFinite(paidAmount) || paidAmount < 0) {
      const existing = await this.findOrderByCode(orderCode);
      if (existing && (existing.status === "pending" || existing.status === "activation_failed")) {
        await this.updateOrderStatus(
          orderCode,
          "failed",
          {
            failureReason: `Số tiền thanh toán (${String(orderData.amount)}) không hợp lệ`,
          },
          undefined,
          { expectedCurrentStatus: existing.status }
        );
      }
      return {
        success: false,
        message: "Số tiền thanh toán không đủ hoặc không hợp lệ",
        error: "INSUFFICIENT_AMOUNT",
      };
    }

    const paymentReference = orderData.reference || orderData.paymentLinkId;
    const gatewayTransactionId = orderData.paymentLinkId || orderData.reference;

    return this.completeOrderAtomically({
      orderCode,
      paidAmountVnd: Math.trunc(paidAmount),
      gateway: "vietqr_payos",
      paymentReference,
      gatewayTransactionId,
      webhookSignature: effectiveSignature,
      webhookPayload: payload as unknown as Record<string, unknown>,
      isVerified: isSignatureValid,
      orderMetadata: {
        paymentReference,
        transactionDateTime: orderData.transactionDateTime || new Date().toISOString(),
        gatewayTransactionId: gatewayTransactionId || `tx_${Date.now()}`,
      },
      enforceExpiry: true,
      successMessageBuilder: (completed) =>
        completed.billingCycle === "lifetime"
          ? `Đơn hàng #${orderCode} đã kích hoạt thành công gói Nâng cấp vĩnh viễn (Pro Trọn Đời)!`
          : `Đơn hàng #${orderCode} kích hoạt thành công gói ${completed.tier.toUpperCase()}!`,
    });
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
   * Admin 1-click manual bank transfer reconciliation & atomic Pro activation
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
    const result = await this.completeOrderAtomically({
      orderCode,
      paidAmountVnd: order.amountVnd,
      gateway: "bank_transfer",
      paymentReference: reference,
      gatewayTransactionId: reference,
      webhookPayload: {
        manualApproval: true,
        approvedByAdminId: adminUserId,
        note: note?.trim() || null,
      },
      isVerified: true,
      orderMetadata: {
        approvedByAdminId: adminUserId,
        approvalNote: note?.trim() || "Admin xác nhận đối soát chuyển khoản VietQR",
        approvedAt: new Date().toISOString(),
      },
      enforceExpiry: false,
      successMessageBuilder: () =>
        `Đã xác nhận thanh toán và mở khóa Pro Vĩnh Viễn cho đơn #${orderCode}.`,
    });

    return {
      success: result.success,
      message: result.message,
      order: result.order,
    };
  }
}

export const paymentService = new CommercialPaymentService();
