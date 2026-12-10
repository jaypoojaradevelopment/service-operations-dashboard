import { readFile } from 'node:fs/promises';
import { buildApp } from './app';
const input: unknown = JSON.parse(await readFile('service-usage.json', 'utf8'));
const app = buildApp(input, true);
await app.listen({ port: 4000, host: '0.0.0.0' });
