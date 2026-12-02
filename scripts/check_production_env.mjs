#!/usr/bin/env node
/**
 * ChMany Production Environment Readiness Auditor (A-2)
 * Inspects .env.local and process.env (never prints secret values) and outputs
 * exact `vercel env add` commands for any missing Production variables.
 */
import fs from "node:fs";
import path from "node:path";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "");
    out[key] = val;
  }
  return out;
}

const env = {
  ...loadEnvFile(path.join(process.cwd(), ".env.local")),
  ...process.env,
};

const GROUPS = [
  {
    name: "Core Supabase & Site (Bắt buộc)",
    vars: [
      { key: "NEXT_PUBLIC_SUPABASE_URL", required: true, note: "URL dự án Supabase Cloud" },
      { key: "NEXT_PUBLIC_SUPABASE_ANON_KEY", required: true, note: "Public anon/publishable key" },
      {
        key: "SUPABASE_SECRET_KEY",
        alt: "SUPABASE_SERVICE_ROLE_KEY",
        required: true,
        note: "Bắt buộc cho Admin CMS, đơn hàng 259k, kích hoạt Pro & Upload Storage",
      },
      {
        key: "NEXT_PUBLIC_SITE_URL",
        alt: "NEXT_PUBLIC_APP_URL",
        required: true,
        note: "Domain chính thức (VD: https://chmany.vercel.app hoặc domain riêng)",
      },
    ],
  },
  {
    name: "Thanh toán Gói 259.000đ Vĩnh viễn (VietQR / PayOS)",
    vars: [
      { key: "PAYMENT_BANK_ID", required: true, note: "Mã ngân hàng Napas (VD: MB, VCB, TCB, ACB)" },
      { key: "PAYMENT_BANK_NAME", required: true, note: "Tên ngân hàng hiển thị (VD: MB Bank)" },
      { key: "PAYMENT_ACCOUNT_NO", required: true, note: "Số tài khoản nhận tiền" },
      { key: "PAYMENT_ACCOUNT_NAME", required: true, note: "Tên chủ tài khoản (IN HOA KHÔNG DẤU)" },
      {
        key: "PAYOS_CHECKSUM_KEY",
        alt: "PAYMENT_WEBHOOK_SECRET",
        required: false,
        note: "Khuyến nghị: tự động mở khóa Pro qua webhook PayOS (hoặc đặt PAYMENT_MANUAL_TRANSFER_ENABLED=true)",
      },
    ],
  },
  {
    name: "AI & Mở rộng Production (Khuyến nghị)",
    vars: [
      { key: "GEMINI_API_KEY", required: false, note: "Mở khóa chấm bài Viết, Nói AI và Gia sư AI" },
      { key: "UPSTASH_REDIS_REST_URL", required: false, note: "Rate limiting phân tán trên Vercel Serverless" },
      { key: "UPSTASH_REDIS_REST_TOKEN", required: false, note: "Token Upstash Redis REST" },
    ],
  },
];

let missingRequired = [];
console.log("=== CHMANY PRODUCTION ENVIRONMENT CHECKLIST (A-2) ===\n");

for (const group of GROUPS) {
  console.log(`[${group.name}]`);
  for (const item of group.vars) {
    const val = env[item.key] || (item.alt ? env[item.alt] : "");
    const present = Boolean(val && val.trim() && !val.includes("your-project"));
    const status = present ? "✅ Đã cấu hình" : item.required ? "❌ THIẾU (Bắt buộc)" : "⚠️  Chưa đặt (Tùy chọn)";
    console.log(`  - ${item.key}${item.alt ? ` (hoặc ${item.alt})` : ""}: ${status}`);
    if (!present) {
      console.log(`      -> ${item.note}`);
      if (item.required) missingRequired.push(item.key);
    }
  }
  console.log("");
}

if (missingRequired.length > 0) {
  console.log("👉 Lệnh thêm các biến bắt buộc lên Vercel Production:");
  for (const key of missingRequired) {
    console.log(`   npx vercel env add ${key} production`);
  }
  console.log("\nSau khi thêm đủ biến môi trường, chạy: npx vercel --prod");
} else {
  console.log("🎉 Toàn bộ biến môi trường bắt buộc đã sẵn sàng!");
}
