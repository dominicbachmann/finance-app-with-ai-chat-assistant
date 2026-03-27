-- ============================================================
-- SEED DATA: Vault Personal Finance Demo
-- Dates are relative to CURRENT_DATE for fresh-looking data
-- ============================================================

-- Accounts
INSERT INTO accounts (id, name, type, balance, currency, color, icon) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Chase Checking',     'checking',    0, 'USD', '#1E88E5', 'account_balance'),
  ('a0000000-0000-0000-0000-000000000002', 'High-Yield Savings', 'savings',     0, 'USD', '#43A047', 'savings'),
  ('a0000000-0000-0000-0000-000000000003', 'Amex Credit Card',   'credit_card', 0, 'USD', '#E53935', 'credit_card'),
  ('a0000000-0000-0000-0000-000000000004', 'Cash Wallet',        'cash',        0, 'USD', '#FB8C00', 'wallet'),
  ('a0000000-0000-0000-0000-000000000005', 'Investment Account', 'investment',  0, 'USD', '#8E24AA', 'trending_up');

-- Parent categories
INSERT INTO categories (id, name, icon, color, parent_id, is_system) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'Housing',       'home',            '#5C6BC0', NULL, true),
  ('c0000000-0000-0000-0000-000000000002', 'Food',          'restaurant',      '#66BB6A', NULL, true),
  ('c0000000-0000-0000-0000-000000000003', 'Transport',     'directions_car',  '#FFA726', NULL, true),
  ('c0000000-0000-0000-0000-000000000004', 'Entertainment', 'movie',           '#EF5350', NULL, true),
  ('c0000000-0000-0000-0000-000000000005', 'Health',        'favorite',        '#EC407A', NULL, true),
  ('c0000000-0000-0000-0000-000000000006', 'Shopping',      'shopping_bag',    '#AB47BC', NULL, true),
  ('c0000000-0000-0000-0000-000000000007', 'Income',        'attach_money',    '#26A69A', NULL, true),
  ('c0000000-0000-0000-0000-000000000008', 'Personal',      'person',          '#78909C', NULL, true);

-- Subcategories
INSERT INTO categories (id, name, icon, color, parent_id, is_system) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Rent',          'home',            '#5C6BC0', 'c0000000-0000-0000-0000-000000000001', true),
  ('c1000000-0000-0000-0000-000000000002', 'Utilities',     'bolt',            '#5C6BC0', 'c0000000-0000-0000-0000-000000000001', true),
  ('c1000000-0000-0000-0000-000000000003', 'Insurance',     'shield',          '#5C6BC0', 'c0000000-0000-0000-0000-000000000001', true),
  ('c1000000-0000-0000-0000-000000000004', 'Groceries',     'local_grocery_store', '#66BB6A', 'c0000000-0000-0000-0000-000000000002', true),
  ('c1000000-0000-0000-0000-000000000005', 'Restaurants',   'restaurant',      '#66BB6A', 'c0000000-0000-0000-0000-000000000002', true),
  ('c1000000-0000-0000-0000-000000000006', 'Coffee',        'local_cafe',      '#66BB6A', 'c0000000-0000-0000-0000-000000000002', true),
  ('c1000000-0000-0000-0000-000000000007', 'Gas',           'local_gas_station', '#FFA726', 'c0000000-0000-0000-0000-000000000003', true),
  ('c1000000-0000-0000-0000-000000000008', 'Public Transit','directions_bus',  '#FFA726', 'c0000000-0000-0000-0000-000000000003', true),
  ('c1000000-0000-0000-0000-000000000009', 'Parking',       'local_parking',   '#FFA726', 'c0000000-0000-0000-0000-000000000003', true),
  ('c1000000-0000-0000-0000-000000000010', 'Streaming',     'subscriptions',   '#EF5350', 'c0000000-0000-0000-0000-000000000004', true),
  ('c1000000-0000-0000-0000-000000000011', 'Games',         'sports_esports',  '#EF5350', 'c0000000-0000-0000-0000-000000000004', true),
  ('c1000000-0000-0000-0000-000000000012', 'Events',        'confirmation_number', '#EF5350', 'c0000000-0000-0000-0000-000000000004', true),
  ('c1000000-0000-0000-0000-000000000013', 'Gym',           'fitness_center',  '#EC407A', 'c0000000-0000-0000-0000-000000000005', true),
  ('c1000000-0000-0000-0000-000000000014', 'Medical',       'local_hospital',  '#EC407A', 'c0000000-0000-0000-0000-000000000005', true),
  ('c1000000-0000-0000-0000-000000000015', 'Pharmacy',      'medication',      '#EC407A', 'c0000000-0000-0000-0000-000000000005', true),
  ('c1000000-0000-0000-0000-000000000016', 'Clothing',      'checkroom',       '#AB47BC', 'c0000000-0000-0000-0000-000000000006', true),
  ('c1000000-0000-0000-0000-000000000017', 'Electronics',   'devices',         '#AB47BC', 'c0000000-0000-0000-0000-000000000006', true),
  ('c1000000-0000-0000-0000-000000000018', 'Home',          'weekend',         '#AB47BC', 'c0000000-0000-0000-0000-000000000006', true),
  ('c1000000-0000-0000-0000-000000000019', 'Salary',        'work',            '#26A69A', 'c0000000-0000-0000-0000-000000000007', true),
  ('c1000000-0000-0000-0000-000000000020', 'Freelance',     'laptop',          '#26A69A', 'c0000000-0000-0000-0000-000000000007', true),
  ('c1000000-0000-0000-0000-000000000021', 'Interest',      'percent',         '#26A69A', 'c0000000-0000-0000-0000-000000000007', true),
  ('c1000000-0000-0000-0000-000000000022', 'Gifts',         'card_giftcard',   '#78909C', 'c0000000-0000-0000-0000-000000000008', true),
  ('c1000000-0000-0000-0000-000000000023', 'Education',     'school',          '#78909C', 'c0000000-0000-0000-0000-000000000008', true),
  ('c1000000-0000-0000-0000-000000000024', 'Subscriptions', 'autorenew',       '#78909C', 'c0000000-0000-0000-0000-000000000008', true);

INSERT INTO categories (id, name, icon, color, parent_id, is_system) VALUES
  ('c0000000-0000-0000-0000-000000000099', 'Uncategorized', 'help_outline', '#9E9E9E', NULL, true);

-- Recurring transactions
INSERT INTO recurring_transactions (id, account_id, category_id, type, amount, description, frequency, next_due_date, is_active, auto_create, reminder_days) VALUES
  ('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'expense', 1800.00, 'Rent',          'monthly',  date_trunc('month', CURRENT_DATE + interval '1 month')::date, true, true, 3),
  ('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000010', 'expense',   15.99, 'Netflix',       'monthly',  (date_trunc('month', CURRENT_DATE) + interval '14 days')::date, true, true, 0),
  ('e0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000013', 'expense',   45.00, 'Gym Membership','monthly',  (date_trunc('month', CURRENT_DATE) + interval '4 days')::date, true, true, 0),
  ('e0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000019', 'income',  3200.00, 'Salary',        'biweekly', (date_trunc('month', CURRENT_DATE) + interval '14 days')::date, true, true, 0),
  ('e0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000003', 'expense',  120.00, 'Car Insurance', 'monthly',  (date_trunc('month', CURRENT_DATE) + interval '19 days')::date, true, true, 5);

-- Budgets
INSERT INTO budgets (id, category_id, amount, period, start_date, is_active) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000004', 400.00, 'monthly', date_trunc('month', CURRENT_DATE)::date, true),
  ('b0000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000005', 200.00, 'monthly', date_trunc('month', CURRENT_DATE)::date, true),
  ('b0000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000010', 150.00, 'monthly', date_trunc('month', CURRENT_DATE)::date, true),
  ('b0000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000016', 300.00, 'monthly', date_trunc('month', CURRENT_DATE)::date, true),
  ('b0000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000007', 100.00, 'monthly', date_trunc('month', CURRENT_DATE)::date, true);

-- Salary on 1st and 15th for last 6 months
INSERT INTO transactions (account_id, category_id, type, amount, description, date, is_recurring, recurring_id)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000019',
  'income', 3200.00, 'Salary Deposit',
  d::date, true, 'e0000000-0000-0000-0000-000000000004'
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  CURRENT_DATE,
  interval '1 month'
) AS months(m)
CROSS JOIN LATERAL (
  VALUES (m::date), ((m + interval '14 days')::date)
) AS paydays(d)
WHERE d <= CURRENT_DATE;

-- Rent on 1st of each month
INSERT INTO transactions (account_id, category_id, type, amount, description, date, is_recurring, recurring_id)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000001',
  'expense', 1800.00, 'Rent Payment',
  m::date, true, 'e0000000-0000-0000-0000-000000000001'
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m);

-- Netflix monthly
INSERT INTO transactions (account_id, category_id, type, amount, description, date, is_recurring, recurring_id)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000010',
  'expense', 15.99, 'Netflix',
  (m + interval '14 days')::date, true, 'e0000000-0000-0000-0000-000000000002'
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m)
WHERE (m + interval '14 days')::date <= CURRENT_DATE;

-- Gym monthly
INSERT INTO transactions (account_id, category_id, type, amount, description, date, is_recurring, recurring_id)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000013',
  'expense', 45.00, 'Gym Membership',
  (m + interval '4 days')::date, true, 'e0000000-0000-0000-0000-000000000003'
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m)
WHERE (m + interval '4 days')::date <= CURRENT_DATE;

-- Car insurance monthly
INSERT INTO transactions (account_id, category_id, type, amount, description, date, is_recurring, recurring_id)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000003',
  'expense', 120.00, 'Car Insurance',
  (m + interval '19 days')::date, true, 'e0000000-0000-0000-0000-000000000005'
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m)
WHERE (m + interval '19 days')::date <= CURRENT_DATE;

-- Groceries every 3 days
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000004',
  'expense',
  40 + (EXTRACT(DOY FROM d::date)::int % 80),
  CASE (EXTRACT(DOY FROM d::date)::int % 3)
    WHEN 0 THEN 'Whole Foods'
    WHEN 1 THEN 'Trader Joes'
    ELSE 'Costco'
  END,
  d::date
FROM generate_series(
  CURRENT_DATE - interval '6 months',
  CURRENT_DATE,
  interval '3 days'
) AS days(d);

-- Coffee shops every 4 days
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000003',
  'c1000000-0000-0000-0000-000000000006',
  'expense',
  4.50 + (EXTRACT(DOY FROM d::date)::int % 4),
  CASE (EXTRACT(DOY FROM d::date)::int % 2)
    WHEN 0 THEN 'Starbucks'
    ELSE 'Blue Bottle Coffee'
  END,
  d::date
FROM generate_series(
  CURRENT_DATE - interval '6 months',
  CURRENT_DATE,
  interval '4 days'
) AS days(d);

-- Restaurants weekly
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000003',
  'c1000000-0000-0000-0000-000000000005',
  'expense',
  25 + (EXTRACT(DOY FROM d::date)::int % 50),
  CASE (EXTRACT(DOY FROM d::date)::int % 4)
    WHEN 0 THEN 'Chipotle'
    WHEN 1 THEN 'Sushi Place'
    WHEN 2 THEN 'Thai Garden'
    ELSE 'Pizza Night'
  END,
  d::date
FROM generate_series(
  CURRENT_DATE - interval '6 months',
  CURRENT_DATE,
  interval '7 days'
) AS days(d);

-- Gas every 15 days
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000007',
  'expense',
  35 + (EXTRACT(DOY FROM d::date)::int % 30),
  'Shell Gas Station',
  d::date
FROM generate_series(
  CURRENT_DATE - interval '6 months',
  CURRENT_DATE,
  interval '15 days'
) AS days(d);

-- Shopping every 14 days on credit card
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000003',
  CASE (EXTRACT(DOY FROM d::date)::int % 2)
    WHEN 0 THEN 'c1000000-0000-0000-0000-000000000016'::uuid
    ELSE 'c1000000-0000-0000-0000-000000000017'::uuid
  END,
  'expense',
  20 + (EXTRACT(DOY FROM d::date)::int % 130),
  CASE (EXTRACT(DOY FROM d::date)::int % 4)
    WHEN 0 THEN 'Amazon'
    WHEN 1 THEN 'Target'
    WHEN 2 THEN 'Uniqlo'
    ELSE 'Best Buy'
  END,
  d::date
FROM generate_series(
  CURRENT_DATE - interval '6 months',
  CURRENT_DATE,
  interval '14 days'
) AS days(d);

-- Utilities monthly
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000002',
  'expense',
  80 + (EXTRACT(MONTH FROM m::date)::int * 15),
  'Electric & Water',
  (m + interval '20 days')::date
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m)
WHERE (m + interval '20 days')::date <= CURRENT_DATE;

-- Monthly savings transfer
INSERT INTO transactions (account_id, transfer_to_account_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000002',
  'transfer', 500.00, 'Monthly Savings Transfer',
  (m + interval '1 day')::date
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m)
WHERE (m + interval '1 day')::date <= CURRENT_DATE;

-- Credit card payments monthly
INSERT INTO transactions (account_id, transfer_to_account_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000003',
  'transfer', 800.00, 'Credit Card Payment',
  (m + interval '24 days')::date
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m)
WHERE (m + interval '24 days')::date <= CURRENT_DATE;

-- Freelance income monthly
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000020',
  'income',
  500 + (EXTRACT(MONTH FROM m::date)::int * 100),
  'Freelance Project Payment',
  (m + interval '10 days')::date
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '1 month'
) AS months(m)
WHERE (m + interval '10 days')::date <= CURRENT_DATE;

-- Interest quarterly
INSERT INTO transactions (account_id, category_id, type, amount, description, date)
SELECT
  'a0000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000021',
  'income', 32.50, 'Interest Payment',
  (m + interval '28 days')::date
FROM generate_series(
  date_trunc('month', CURRENT_DATE - interval '5 months'),
  date_trunc('month', CURRENT_DATE),
  interval '3 months'
) AS months(m)
WHERE (m + interval '28 days')::date <= CURRENT_DATE;

-- Set investment account balance directly
UPDATE accounts SET balance = 28500.00 WHERE id = 'a0000000-0000-0000-0000-000000000005';
