import Fastify from 'fastify';
import staticFiles from '@fastify/static';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  filtersSchema,
  rawSchema,
  summarySchema,
  usageSchema,
  serviceSchema,
  issueSchema,
} from '@ops/shared';
import { z } from 'zod';
import { clean } from './domain/cleaning';
import { matches, summary } from './domain/metrics';
export function buildApp(input: unknown, logger = false) {
  const data = clean(z.array(rawSchema).parse(input));

  const app = Fastify({ logger });

  app.setErrorHandler((err, req, reply) => {
    req.log.error(err);
    return reply.code(500).send({ error: 'InternalError', message: 'Request failed', details: [] });
  });

  for (const path of ['summary', 'usage', 'services', 'data-issues'] as const)
    app.get(`/api/${path}`, async (req, reply) => {
      const parsed = filtersSchema.safeParse(req.query);
      if (!parsed.success)
        return reply.code(400).send({
          error: 'ValidationError',
          message: 'Invalid filters',
          details: parsed.error.issues,
        });
      const f = parsed.data;
      switch (path) {
        case 'summary':
          return summarySchema.parse(summary(data, f));
        case 'usage':
          return z.array(usageSchema).parse(data.rows.filter((x) => matches(x, f)));
        case 'services':
          return z.array(serviceSchema).parse(summary(data, f).services);
        case 'data-issues':
          return z.array(issueSchema).parse(data.issues.filter((x) => matches(x, f)));
      }
    });

  const root = resolve('packages/web/dist');

  if (existsSync(root)) app.register(staticFiles, { root });

  app.setNotFoundHandler((req, reply) => {
    if (
      !req.url.startsWith('/api/') &&
      existsSync(root) &&
      req.method === 'GET' &&
      req.headers.accept?.includes('text/html')
    )
      return reply.sendFile('index.html');
    return reply.code(404).send({ error: 'NotFound', message: 'Route not found', details: [] });
  });

  return app;
}
