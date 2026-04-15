'use client';

export default function GlobalRootError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.ReactElement {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-900">Critical error</h2>
          <p className="mt-2 text-sm text-gray-500">The application failed to load.</p>
          <button
            onClick={reset}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
