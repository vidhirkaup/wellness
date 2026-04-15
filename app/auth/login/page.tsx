import type { Metadata } from 'next';
import { MagicLinkForm } from './components/MagicLinkForm';

export const metadata: Metadata = {
  title: 'Sign in — Wellness',
  description: 'Sign in to your wellness account',
};

export default function LoginPage(): React.ReactElement {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Wellness</h1>
          <p className="mt-2 text-sm text-gray-600">Your daily check-in</p>
        </div>
        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
          <MagicLinkForm />
        </div>
      </div>
    </div>
  );
}
