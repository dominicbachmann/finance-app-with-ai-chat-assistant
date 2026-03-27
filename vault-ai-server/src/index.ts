import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { HashbrownAnthropic } from '@hashbrownai/anthropic';
import { config } from './config.js';

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.post('/api/chat', async (req, res) => {
  const response = HashbrownAnthropic.stream.text({
    apiKey: config.anthropicApiKey,
    request: req.body,
  });

  res.header('Content-Type', 'application/octet-stream');

  for await (const chunk of response) {
    res.write(chunk);
  }

  res.end();
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', model: config.anthropicModel });
});

app.listen(config.port, () => {
  console.log(`Vault AI Server running on http://localhost:${config.port}`);
  console.log(`Anthropic model: ${config.anthropicModel}`);
  console.log(`CORS: ${config.corsOrigin}`);
});

