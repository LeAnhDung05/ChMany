-- ==============================================================================
-- ChMany Migration 006: Commercial Subscription & Payment Engine
-- Standards: Vietnamese Payment Providers (PayOS / VietQR Napas / VNPay / MoMo)
-- Server-Authoritative Entitlement, Webhook Cryptographic Verification, Anti-Cheat
-- ==============================================================================

-- 1. Subscription Orders
CREATE TABLE IF NOT EXISTS subscription_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code BIGINT UNIQUE NOT NULL,
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tier VARCHAR(32) NOT NULL DEFAULT 'pro', -- 'free', 'pro', 'vip'
  billing_cycle VARCHAR(32) NOT NULL DEFAULT 'monthly', -- 'monthly', 'yearly', 'lifetime'
  amount_vnd INT NOT NULL,
  original_amount_vnd INT NOT NULL,
  discount_amount_vnd INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'cancelled', 'refunded'
  payment_method VARCHAR(32) NOT NULL DEFAULT 'vietqr_payos', -- 'vietqr_payos', 'vnpay', 'momo', 'bank_transfer'
  payment_memo VARCHAR(64) NOT NULL, -- e.g. "CHMANY 83921"
  checkout_url TEXT,
  qr_code_data TEXT,
  payment_reference VARCHAR(128),
  signature VARCHAR(256),
  ip_address VARCHAR(45),
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 minutes')
);

-- 2. Payment Transactions & Webhook Audit Log
CREATE TABLE IF NOT EXISTS payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES subscription_orders(id) ON DELETE CASCADE,
  order_code BIGINT NOT NULL,
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount_vnd INT NOT NULL,
  gateway VARCHAR(32) NOT NULL, -- 'payos', 'vnpay', 'momo', 'manual_vietqr'
  gateway_transaction_id VARCHAR(128),
  webhook_signature VARCHAR(256),
  webhook_payload JSONB NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Refund Records
CREATE TABLE IF NOT EXISTS refund_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES subscription_orders(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount_vnd INT NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'processed'
  admin_notes TEXT,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- ==============================================================================
-- INDEXES FOR FAST ORDER LOOKUP & RECONCILIATION
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_sub_orders_user ON subscription_orders(user_id, status);
CREATE INDEX IF NOT EXISTS idx_sub_orders_code ON subscription_orders(order_code);
CREATE INDEX IF NOT EXISTS idx_sub_orders_created ON subscription_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pay_transactions_code ON payment_transactions(order_code);
CREATE INDEX IF NOT EXISTS idx_refund_records_user ON refund_records(user_id);

-- ==============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE subscription_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE refund_records ENABLE ROW LEVEL SECURITY;

-- Learners can only view their own orders
CREATE POLICY "Learners can view their own subscription orders" ON subscription_orders
  FOR SELECT USING (auth.uid()::text = user_id);

-- System service role can manage orders & transactions
CREATE POLICY "Admins can view all subscription orders" ON subscription_orders
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles WHERE user_id = auth.uid()::text AND role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Learners can view their own payment transactions" ON payment_transactions
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Learners can view and create their own refund requests" ON refund_records
  FOR ALL USING (auth.uid()::text = user_id);

