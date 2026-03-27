export const config = {
  port: parseInt(process.env.PORT ?? '3333'),
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  anthropicModel: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-6',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
};
