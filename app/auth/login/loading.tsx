export default function LoginLoading(): React.ReactElement {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="mx-auto h-8 w-32 animate-pulse rounded bg-gray-200" />
          <div className="mx-auto mt-2 h-4 w-24 animate-pulse rounded bg-gray-100" />
        </div>
        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
          <div className="space-y-4">
            <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-gray-100" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-indigo-100" />
          </div>
        </div>
      </div>
    </div>
  );
}
