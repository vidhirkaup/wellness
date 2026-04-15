export async function register(): Promise<void> {
  // Validate env at cold start — fails fast before any request is served
  if (process.env['NEXT_RUNTIME'] === 'nodejs') {
    await import('./lib/env');
  }
}
