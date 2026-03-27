-- Recalculate account balance from transactions
CREATE OR REPLACE FUNCTION recalculate_account_balance(target_account_id uuid)
RETURNS void AS $$
DECLARE
  new_balance decimal(12,2);
BEGIN
  SELECT COALESCE(
    SUM(
      CASE
        WHEN type = 'income' THEN amount
        WHEN type = 'expense' THEN -amount
        WHEN type = 'transfer' AND account_id = target_account_id THEN -amount
        WHEN type = 'transfer' AND transfer_to_account_id = target_account_id THEN amount
        ELSE 0
      END
    ), 0
  ) INTO new_balance
  FROM transactions
  WHERE account_id = target_account_id
     OR transfer_to_account_id = target_account_id;

  UPDATE accounts SET balance = new_balance WHERE id = target_account_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger function for transaction changes
CREATE OR REPLACE FUNCTION on_transaction_change()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM recalculate_account_balance(OLD.account_id);
    IF OLD.transfer_to_account_id IS NOT NULL THEN
      PERFORM recalculate_account_balance(OLD.transfer_to_account_id);
    END IF;
    RETURN OLD;
  END IF;

  PERFORM recalculate_account_balance(NEW.account_id);
  IF NEW.transfer_to_account_id IS NOT NULL THEN
    PERFORM recalculate_account_balance(NEW.transfer_to_account_id);
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.account_id != NEW.account_id THEN
      PERFORM recalculate_account_balance(OLD.account_id);
    END IF;
    IF OLD.transfer_to_account_id IS DISTINCT FROM NEW.transfer_to_account_id
       AND OLD.transfer_to_account_id IS NOT NULL THEN
      PERFORM recalculate_account_balance(OLD.transfer_to_account_id);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_transaction_balance
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE FUNCTION on_transaction_change();

-- Aggregation function: spending by category for a date range
CREATE OR REPLACE FUNCTION get_spending_by_category(
  start_date date,
  end_date date
)
RETURNS TABLE(category_id uuid, category_name text, category_icon text, category_color text, total decimal(12,2)) AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id AS category_id,
    c.name AS category_name,
    c.icon AS category_icon,
    c.color AS category_color,
    COALESCE(SUM(t.amount), 0) AS total
  FROM categories c
  LEFT JOIN transactions t
    ON t.category_id = c.id
    AND t.type = 'expense'
    AND t.date >= start_date
    AND t.date <= end_date
  WHERE c.parent_id IS NOT NULL
  GROUP BY c.id, c.name, c.icon, c.color
  HAVING COALESCE(SUM(t.amount), 0) > 0
  ORDER BY total DESC;
END;
$$ LANGUAGE plpgsql;

-- Budget progress function
CREATE OR REPLACE FUNCTION get_budget_progress(target_budget_id uuid)
RETURNS TABLE(budget_id uuid, budget_amount decimal(12,2), spent decimal(12,2), remaining decimal(12,2)) AS $$
DECLARE
  b record;
  period_start date;
  period_end date;
BEGIN
  SELECT * INTO b FROM budgets WHERE id = target_budget_id;
  IF NOT FOUND THEN RETURN; END IF;

  CASE b.period
    WHEN 'monthly' THEN
      period_start := date_trunc('month', CURRENT_DATE)::date;
      period_end := (date_trunc('month', CURRENT_DATE) + interval '1 month' - interval '1 day')::date;
    WHEN 'weekly' THEN
      period_start := date_trunc('week', CURRENT_DATE)::date;
      period_end := (date_trunc('week', CURRENT_DATE) + interval '6 days')::date;
    WHEN 'yearly' THEN
      period_start := date_trunc('year', CURRENT_DATE)::date;
      period_end := (date_trunc('year', CURRENT_DATE) + interval '1 year' - interval '1 day')::date;
  END CASE;

  RETURN QUERY
  SELECT
    b.id AS budget_id,
    b.amount AS budget_amount,
    COALESCE(SUM(t.amount), 0) AS spent,
    b.amount - COALESCE(SUM(t.amount), 0) AS remaining
  FROM transactions t
  WHERE t.category_id = b.category_id
    AND t.type = 'expense'
    AND t.date >= period_start
    AND t.date <= period_end
  GROUP BY b.id, b.amount;
END;
$$ LANGUAGE plpgsql;
