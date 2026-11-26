import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import type { Context, Handler } from 'aws-lambda';
import express = require('express');
import serverlessHttp = require('serverless-http');
import { AppModule } from './app.module';
import { configureApp, registerPgTimestampParser } from './app.setup';

registerPgTimestampParser();

let cachedHandlerPromise: Promise<ReturnType<typeof serverlessHttp>> | null =
  null;

function normalizeNetlifyRequestPath(rawUrl?: string): string {
  const inputUrl = rawUrl || '/';
  const fnPrefix = '/.netlify/functions/api';

  let normalized = inputUrl.startsWith(fnPrefix)
    ? inputUrl.slice(fnPrefix.length) || '/'
    : inputUrl;

  if (normalized === '/v1' || normalized.startsWith('/v1/') || normalized.startsWith('/v1?')) {
    normalized = `/api${normalized}`;
  }

  return normalized || '/';
}

async function createServerlessHandler(): Promise<
  ReturnType<typeof serverlessHttp>
> {
  const expressApp = express();
  const adapter = new ExpressAdapter(expressApp);
  const app = await NestFactory.create(AppModule, adapter);

  configureApp(app);
  await app.init();

  return serverlessHttp(expressApp, {
    binary: [
      'multipart/form-data',
      'image/*',
      'application/octet-stream',
      'application/pdf',
      'application/zip',
    ],
    request: (req: { url?: string }) => {
      req.url = normalizeNetlifyRequestPath(req.url);
    },
  });
}

export const handler: Handler = async (event: unknown, context: Context) => {
  // Keep warm PostgreSQL connection pools open without blocking Lambda response
  context.callbackWaitsForEmptyEventLoop = false;

  if (!cachedHandlerPromise) {
    cachedHandlerPromise = createServerlessHandler().catch((err) => {
      cachedHandlerPromise = null;
      throw err;
    });
  }

  const serverlessHandler = await cachedHandlerPromise;
  return serverlessHandler(
    event as Record<string, unknown>,
    context as unknown as Record<string, unknown>,
  );
};
