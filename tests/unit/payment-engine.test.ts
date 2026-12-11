import { describe, it, expect, beforeEach, vi } from "vitest";
import { CommercialPaymentService, PAYMENT_BANK_CONFIG } from "@/services/payment/payment-service";
import { repository } from "@/lib/db/repository";
import crypto from "crypto";

describe("Commercial Payment Engine (PayOS / VietQR Napas)", () => {
  let paymentService: CommercialPaymentService;
  const testUserId = "user_test_student_payment";

  beforeEach(() => {
    paymentService = new CommercialPaymentService();
  });

  it("should create a monthly Pro subscription order with valid VietQR URL and memo", async () => {
    const res = await paymentService.createSubscriptionOrder(
      testUserId,
      { tier: "pro", billingCycle: "monthly", paymentMethod: "vietqr_payos" },
      "127.0.0.1"
    );

    expect(res.success).toBe(true);
    expect(res.order).toBeDefined();
    expect(res.order.amountVnd).toBe(199000);
    expect(res.order.tier).toBe("pro");
    expect(res.order.billingCycle).toBe("monthly");
    expect(res.order.status).toBe("pending");
    expect(res.order.paymentMemo).toBe(`CHMANY ${res.order.orderCode}`);
    expect(res.order.orderCode).toBeGreaterThanOrEqual(100000);
    expect(res.order.orderCode).toBeLessThanOrEqual(999999);

    // Verify VietQR URL conforms to Napas standard
    expect(res.qrImageUrl).toContain("https://img.vietqr.io/image/");
    expect(res.qrImageUrl).toContain(PAYMENT_BANK_CONFIG.bankId);
    expect(res.qrImageUrl).toContain("199000");
  });

  it("should create a 259,000 VND permanent lifetime Pro order and activate permanently on webhook", async () => {
    const res = await paymentService.createSubscriptionOrder(testUserId, {
      tier: "pro",
      billingCycle: "lifetime",
      paymentMethod: "vietqr_payos",
    });

    expect(res.success).toBe(true);
    expect(res.order.tier).toBe("pro");
    expect(res.order.billingCycle).toBe("lifetime");
    expect(res.order.amountVnd).toBe(259000);
    expect(res.order.originalAmountVnd).toBe(259000);
    expect(res.qrImageUrl).toContain("259000");

    const webhookResult = await paymentService.processPaymentWebhook({
      code: "00",
      desc: "Success",
      data: {
        orderCode: res.order.orderCode,
        amount: 259000,
        description: res.order.paymentMemo,
        reference: "TX_LIFETIME_259K",
        transactionDateTime: new Date().toISOString(),
      },
    });

    expect(webhookResult.success).toBe(true);
    expect(webhookResult.order?.status).toBe("completed");

    const profile = await repository.getProfile(testUserId);
    expect(profile?.isPremium).toBe(true);
    expect(profile?.subscriptionTier).toBe("pro");
    expect(profile?.billingCycle).toBe("lifetime");
    expect(profile?.subscriptionExpiresAt).toBeUndefined();
  });

  it("should calculate correct discount and amount for Yearly Pro plan", async () => {
    const res = await paymentService.createSubscriptionOrder(
      testUserId,
      { tier: "pro", billingCycle: "yearly" }
    );

    expect(res.order.amountVnd).toBe(1490000);
    expect(res.order.originalAmountVnd).toBe(2388000);
    expect(res.order.discountAmountVnd).toBe(898000);
  });

  it("should retrieve an existing order by code", async () => {
    const created = await paymentService.createSubscriptionOrder(testUserId, {
      tier: "pro",
      billingCycle: "monthly",
    });

    const fetched = await paymentService.getOrder(created.order.orderCode);
    expect(fetched).not.toBeNull();
    expect(fetched?.orderCode).toBe(created.order.orderCode);
    expect(fetched?.status).toBe("pending");
  });

  it("should correctly verify HMAC SHA256 webhook signatures", () => {
    const prevKey = process.env.PAYOS_CHECKSUM_KEY;
    const secretKey = "test_secret_key_12345";
    process.env.PAYOS_CHECKSUM_KEY = secretKey;
    try {
      const customService = new CommercialPaymentService();

      const payloadData = {
        orderCode: 123456,
        amount: 199000,
        description: "CHMANY 123456",
      };

      // Construct valid signature
      const sortedKeys = Object.keys(payloadData).sort();
      const dataString = sortedKeys.map((k) => `${k}=${(payloadData as Record<string, unknown>)[k]}`).join("&");
      const validSignature = crypto.createHmac("sha256", secretKey).update(dataString).digest("hex");

      expect(customService.verifyWebhookSignature(payloadData, validSignature)).toBe(true);

      // Tampered payload
      expect(
        customService.verifyWebhookSignature(
          { ...payloadData, amount: 99999 },
          validSignature
        )
      ).toBe(false);
    } finally {
      if (prevKey === undefined) delete process.env.PAYOS_CHECKSUM_KEY;
      else process.env.PAYOS_CHECKSUM_KEY = prevKey;
    }
  });

  it("should process payment webhook and authoritatively upgrade user subscription", async () => {
    const created = await paymentService.createSubscriptionOrder(testUserId, {
      tier: "pro",
      billingCycle: "monthly",
    });

    const webhookPayload = {
      code: "00",
      desc: "Success",
      data: {
        orderCode: created.order.orderCode,
        amount: 199000,
        description: created.order.paymentMemo,
        reference: "TX_PAYOS_12345678",
        transactionDateTime: new Date().toISOString(),
      },
    };

    const result = await paymentService.processPaymentWebhook(webhookPayload);
    expect(result.success).toBe(true);
    expect(result.order?.status).toBe("completed");

    // Verify user profile is authoritatively upgraded in repository
    const userProfile = await repository.getProfile(testUserId);
    expect(userProfile).not.toBeNull();
    expect(userProfile?.isPremium).toBe(true);
    expect(userProfile?.subscriptionTier).toBe("pro");
    expect(userProfile?.subscriptionExpiresAt).toBeDefined();

    // Verify payment transaction record was archived
    const transactions = await repository.listPaymentTransactions();
    const tx = transactions.find((t) => t.orderCode === created.order.orderCode);
    expect(tx).toBeDefined();
    expect(tx?.amountVnd).toBe(199000);
  });

  it("should reject underpayment and mark order as failed", async () => {
    const created = await paymentService.createSubscriptionOrder(testUserId, {
      tier: "pro",
      billingCycle: "monthly",
    });

    const fraudPayload = {
      code: "00",
      data: {
        orderCode: created.order.orderCode,
        amount: 10000, // Fraudulent underpayment: 10,000 VND instead of 199,000 VND
        description: created.order.paymentMemo,
      },
    };

    const result = await paymentService.processPaymentWebhook(fraudPayload);
    expect(result.success).toBe(false);
    expect(result.error).toBe("INSUFFICIENT_AMOUNT");

    const order = await paymentService.getOrder(created.order.orderCode);
    expect(order?.status).toBe("failed");
  });

  it("should handle webhook idempotency gracefully", async () => {
    const created = await paymentService.createSubscriptionOrder(testUserId, {
      tier: "pro",
      billingCycle: "monthly",
    });

    const webhookPayload = {
      code: "00",
      data: {
        orderCode: created.order.orderCode,
        amount: 199000,
        description: created.order.paymentMemo,
      },
    };

    // First attempt -> completes order
    const firstCall = await paymentService.processPaymentWebhook(webhookPayload);
    expect(firstCall.success).toBe(true);

    // Second attempt -> idempotent acknowledgement without error
    const secondCall = await paymentService.processPaymentWebhook(webhookPayload);
    expect(secondCall.success).toBe(true);
    expect(secondCall.message).toContain("Idempotent");
  });

  it("should execute sandbox simulation to confirm order in testing", async () => {
    const created = await paymentService.createSubscriptionOrder(testUserId, {
      tier: "pro",
      billingCycle: "yearly",
    });

    const simResult = await paymentService.simulatePaymentConfirmation(created.order.orderCode);
    expect(simResult.success).toBe(true);
    expect(simResult.order?.status).toBe("completed");

    const userProfile = await repository.getProfile(testUserId);
    expect(userProfile?.billingCycle).toBe("yearly");
    expect(userProfile?.isPremium).toBe(true);
  });

  it("must not create a checkout order in production until payments are integrated", async () => {
    vi.stubEnv("NODE_ENV", "production");

    try {
      await expect(
        paymentService.createSubscriptionOrder(testUserId, {
          tier: "pro",
          billingCycle: "monthly",
        })
      ).rejects.toThrow("Thanh toán trực tuyến hiện chưa khả dụng");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("must reject webhook signatures when no verification secret is configured", () => {
    const previousChecksum = process.env.PAYOS_CHECKSUM_KEY;
    const previousWebhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;
    delete process.env.PAYOS_CHECKSUM_KEY;
    delete process.env.PAYMENT_WEBHOOK_SECRET;

    try {
      expect(new CommercialPaymentService().verifyWebhookSignature({ orderCode: 123456 }, "abcd")).toBe(false);
    } finally {
      if (previousChecksum === undefined) delete process.env.PAYOS_CHECKSUM_KEY;
      else process.env.PAYOS_CHECKSUM_KEY = previousChecksum;
      if (previousWebhookSecret === undefined) delete process.env.PAYMENT_WEBHOOK_SECRET;
      else process.env.PAYMENT_WEBHOOK_SECRET = previousWebhookSecret;
    }
  });

  it("rejects unsupported payment methods like vnpay and momo instead of silently returning VietQR (CQ-03)", async () => {
    await expect(
      paymentService.createSubscriptionOrder(testUserId, {
        tier: "pro",
        billingCycle: "lifetime",
        paymentMethod: "vnpay" as never,
      })
    ).rejects.toThrow(/chưa được tích hợp/i);

    await expect(
      paymentService.createSubscriptionOrder(testUserId, {
        tier: "pro",
        billingCycle: "lifetime",
        paymentMethod: "momo" as never,
      })
    ).rejects.toThrow(/chưa được tích hợp/i);
  });

  it("marks order activation_failed when Pro activation throws and recovers cleanly on webhook retry (CQ-02)", async () => {
    const userId = "user_activation_retry_test";
    const created = await paymentService.createSubscriptionOrder(userId, {
      tier: "pro",
      billingCycle: "lifetime",
      paymentMethod: "vietqr_payos",
    });

    const payload = {
      code: "00",
      desc: "Success",
      data: {
        orderCode: created.order.orderCode,
        amount: 259000,
        description: created.order.paymentMemo,
        reference: "TX_RETRY_RECOVERY_01",
      },
    };

    const upgradeSpy = vi
      .spyOn(repository, "upgradeUserSubscription")
      .mockRejectedValueOnce(new Error("Simulated transient DB failure"));

    try {
      // First webhook delivery fails during Pro activation -> MUST NOT mark order completed
      const failedAttempt = await paymentService.processPaymentWebhook(payload);
      expect(failedAttempt.success).toBe(false);
      expect(failedAttempt.error).toBe("ACTIVATION_FAILED");

      const midOrder = await paymentService.getOrder(created.order.orderCode);
      expect(midOrder?.status).toBe("activation_failed");

      // Second webhook retry succeeds -> activates Pro and completes order
      const recoveredAttempt = await paymentService.processPaymentWebhook(payload);
      expect(recoveredAttempt.success).toBe(true);
      expect(recoveredAttempt.order?.status).toBe("completed");

      const profile = await repository.getProfile(userId);
      expect(profile?.isPremium).toBe(true);
      expect(profile?.billingCycle).toBe("lifetime");

      const txs = (await repository.listPaymentTransactions()).filter(
        (t) => t.orderCode === created.order.orderCode
      );
      expect(txs).toHaveLength(1);
    } finally {
      upgradeSpy.mockRestore();
    }
  });

  it("prevents duplicate activations and duplicate transactions under concurrent webhook deliveries (CQ-02)", async () => {
    const userId = "user_concurrent_webhook_test";
    const created = await paymentService.createSubscriptionOrder(userId, {
      tier: "pro",
      billingCycle: "lifetime",
      paymentMethod: "vietqr_payos",
    });

    const payload = {
      code: "00",
      desc: "Success",
      data: {
        orderCode: created.order.orderCode,
        amount: 259000,
        description: created.order.paymentMemo,
        reference: "TX_CONCURRENT_01",
      },
    };

    const [r1, r2] = await Promise.all([
      paymentService.processPaymentWebhook(payload),
      paymentService.processPaymentWebhook(payload),
    ]);

    expect(r1.success || r2.success).toBe(true);
    const finalOrder = await paymentService.getOrder(created.order.orderCode);
    expect(finalOrder?.status).toBe("completed");

    const txs = (await repository.listPaymentTransactions()).filter(
      (t) => t.orderCode === created.order.orderCode
    );
    expect(txs).toHaveLength(1);
  });
});

