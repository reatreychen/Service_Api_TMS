/**
 * Build normalized CORS origin allow-list from FRONTEND_URL, CORS_ORIGINS, and local dev defaults.
 */
export function getAllowedOrigins(): string[] {
  const rawOrigins = [
    process.env.FRONTEND_URL,
    process.env.CORS_ORIGINS,
    'http://localhost:3000',
    'http://localhost:5173',
  ]
    .filter(Boolean)
    .flatMap((value) =>
      String(value)
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean),
    );

  return Array.from(new Set(rawOrigins));
}

export function isOriginAllowed(
  origin: string | undefined,
  callback: (err: Error | null, allow?: boolean) => void,
): void {
  if (!origin) {
    callback(null, true);
    return;
  }

  const normalized = origin.trim().replace(/\/+$/, '');
  const allowed = getAllowedOrigins();
  callback(null, allowed.includes(normalized));
}
