export type PaymentAvailability = "available" | "not_available";

export const paymentReadiness: Readonly<{ status: PaymentAvailability; message: string }> = {
  status: "not_available",
  message: "Thanh toán trực tuyến hiện chưa khả dụng. ChMany chưa nhận thanh toán cho đến khi tích hợp và xác minh cổng thanh toán chính thức.",
};
