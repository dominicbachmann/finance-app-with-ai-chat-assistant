import { createTool } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';
import { SupabaseService } from '../../../core/services/supabase.service';

const SCHEMA_DESCRIPTION = `Query the Vault database directly. Use this for data questions that other tools don't cover.

DATABASE SCHEMA:
- accounts (id uuid, name text, type account_type[checking|savings|credit_card|cash|investment], balance decimal, currency text, color text, icon text, is_archived boolean, created_at timestamptz, updated_at timestamptz)
- categories (id uuid, name text, icon text, color text, parent_id uuid FK->categories, is_system boolean, created_at timestamptz)
- transactions (id uuid, account_id uuid FK->accounts, category_id uuid FK->categories, type transaction_type[income|expense|transfer], amount decimal, description text, date date, notes text, transfer_to_account_id uuid FK->accounts, is_recurring boolean, recurring_id uuid FK->recurring_transactions, created_at timestamptz, updated_at timestamptz)
- budgets (id uuid, category_id uuid FK->categories, amount decimal, period budget_period[monthly|weekly|yearly], start_date date, is_active boolean, created_at timestamptz)
- recurring_transactions (id uuid, account_id uuid FK->accounts, category_id uuid FK->categories, type transaction_type[income|expense], amount decimal, description text, frequency recurring_frequency[daily|weekly|biweekly|monthly|yearly], next_due_date date, end_date date, is_active boolean, auto_create boolean, reminder_days int, created_at timestamptz, updated_at timestamptz)

RELATIONSHIPS (use in select for joins):
- transactions.account_id -> accounts (join as: account:accounts(columns...))
- transactions.category_id -> categories (join as: category:categories(columns...))
- transactions.transfer_to_account_id -> accounts (join as: transfer_to_account:accounts(columns...))
- budgets.category_id -> categories (join as: category:categories(columns...))
- recurring_transactions.account_id -> accounts (join as: account:accounts(columns...))
- recurring_transactions.category_id -> categories (join as: category:categories(columns...))
- categories.parent_id -> categories (self-referencing, join as: parent:categories(columns...))

FILTER OPERATORS: eq, neq, gt, gte, lt, lte, like (% wildcards), ilike (case-insensitive like), in (array of values), is (null check)`;

export function createQueryTools(supabaseService: SupabaseService) {
  const queryDatabase = createTool({
    name: 'query_database',
    description: SCHEMA_DESCRIPTION,
    schema: s.object('QueryDatabaseInput', {
      table: s.enumeration('Table to query', [
        'accounts',
        'categories',
        'transactions',
        'budgets',
        'recurring_transactions',
      ] as const),
      select: s.string(
        'Supabase select string. Use * for all columns. Use relation syntax for joins: "*, account:accounts(name, type), category:categories(name)"'
      ),
      filters: s.array(
        'Filter conditions to apply. Use empty array [] for no filters.',
        s.object('Filter', {
          column: s.string('Column name to filter on'),
          operator: s.enumeration('Filter operator', [
            'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'like', 'ilike', 'in', 'is',
          ] as const),
          value: s.string('Filter value as a string. For "in" operator, provide comma-separated values like "val1,val2". For "is" operator, use "null". Numbers are parsed automatically for gt/gte/lt/lte.'),
        })
      ),
      order: s.anyOf([
        s.object('OrderConfig', {
          column: s.string('Column to order by'),
          ascending: s.boolean('true for ascending, false for descending'),
        }),
        s.nullish(),
      ]),
      limit: s.anyOf([
        s.number('Max rows to return (default 50, max 200)'),
        s.nullish(),
      ]),
    }),
    handler: async (input: { table: 'accounts' | 'categories' | 'transactions' | 'budgets' | 'recurring_transactions'; select: string; filters: { column: string; operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike' | 'in' | 'is'; value: string }[]; order?: { column: string; ascending: boolean } | null; limit?: number | null }, _abortSignal: AbortSignal) => {
      const supabase = supabaseService.client;
      let query = supabase.from(input.table).select(input.select);

      for (const filter of input.filters) {
        const op = filter.operator;
        if (op === 'in') {
          query = query.in(filter.column, filter.value.split(',').map(v => v.trim()));
        } else if (op === 'is') {
          query = query.is(filter.column, null);
        } else {
          const numVal = Number(filter.value);
          const coerced = !isNaN(numVal) && filter.value.trim() !== '' ? numVal : filter.value;
          query = (query as any)[op](filter.column, coerced);
        }
      }

      if (input.order) {
        query = query.order(input.order.column, { ascending: input.order.ascending });
      }

      const limit = Math.min(input.limit ?? 50, 200);
      query = query.limit(limit);

      const { data, error } = await query;

      if (error) {
        throw new Error(`Query on "${input.table}" failed: ${error.message}`);
      }

      return data;
    },
  });

  return [queryDatabase];
}
