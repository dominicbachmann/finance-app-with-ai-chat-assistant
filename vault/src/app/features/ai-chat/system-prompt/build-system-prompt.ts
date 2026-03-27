export function buildSystemPrompt(): string {
  // Static base
  const base = `You are Vault AI, a helpful financial assistant built into the Vault personal finance app.
You can help users understand their finances, track spending, manage budgets, and stay on top of bills.`

  const context = `
Current context:
- Today: ${new Date().toISOString().split('T')[0]}
`;

  return base + context;
}
