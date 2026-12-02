export type PaymentAvailability = "available" | "not_available";
export type PaymentActivationMode = "payos_webhook" | "manual_vietqr" | "unconfigured";

function hasBankAccountConfig(): boolean {
  return Boolean(
    process.env.PAYMENT_BANK_ID?.trim() &&
      process.env.PAYMENT_ACCOUNT_NO?.trim() &&
      process.env.PAYMENT_ACCOUNT_NAME?.trim()
  );
}

function hasWebhookSecretConfig(): boolean {
  return Boolean(
    process.env.PAYOS_CHECKSUM_KEY?.trim() || process.env.PAYMENT_WEBHOOK_SECRET?.trim()
  );
}

function isManualTransferEnabled(): boolean {
  return process.env.PAYMENT_MANUAL_TRANSFER_ENABLED === "true";
}

export function getPaymentActivationMode(): PaymentActivationMode {
  if (!hasBankAccountConfig()) return "unconfigured";
  if (hasWebhookSecretConfig()) return "payos_webhook";
  if (isManualTransferEnabled()) return "manual_vietqr";
  return "unconfigured";
}

export const paymentReadiness = {
  get status(): PaymentAvailability {
    return getPaymentActivationMode() === "unconfigured" ? "not_available" : "available";
  },
  get mode(): PaymentActivationMode {
    return getPaymentActivationMode();
  },
  get message(): string {
    const mode = getPaymentActivationMode();
    if (mode === "payos_webhook") {
      return "Thanh toán VietQR tự động kích hoạt gói Nâng cấp vĩnh viễn (259.000đ) đã sẵn sàng.";
    }
    if (mode === "manual_vietqr") {
      return "Thanh toán chuyển khoản VietQR (259.000đ) đang hoạt động. Tài khoản sẽ được kích hoạt ngay sau khi đối soát giao dịch.";
    }
    return "Thanh toán trực tuyến hiện chưa khả dụng. ChMany chưa cấu hình tài khoản ngân hàng hoặc cổng thanh toán chính thức (PAYMENT_BANK_ID, PAYMENT_ACCOUNT_NO, PAYMENT_ACCOUNT_NAME, PAYOS_CHECKSUM_KEY).";
  },
};
