-- Razorpay online payments.
-- Only the server (Supabase secret key, which bypasses RLS) writes these columns, after it has
-- checked Razorpay's signature. Browsers still cannot update orders (see 0002_admin.sql).
alter table public.orders
  add column razorpay_order_id text unique,
  add column razorpay_payment_id text unique,
  add column paid_at timestamptz;
