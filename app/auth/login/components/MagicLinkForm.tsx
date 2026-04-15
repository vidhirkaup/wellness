'use client';

import { useActionState } from 'react';
import { sendMagicLink } from '@/app/auth/actions';
import type { ActionState } from '@/lib/utils';

const initialState: ActionState = { success: false, error: '' };

export function MagicLinkForm(): React.ReactElement {
  const [state, action, isPending] = useActionState(sendMagicLink, initialState);

  if (state.success) {
    return (
      <div className="rounded-lg bg-green-50 p-4 text-center">
        <p className="text-sm font-medium text-green-800">Check your email</p>
        <p className="mt-1 text-sm text-green-700">
          We sent a magic link to your inbox. Click it to sign in.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          placeholder="you@example.com"
        />
        {!state.success && state.fieldErrors?.['email'] && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors['email'][0]}</p>
        )}
      </div>

      {!state.success && state.error && !state.fieldErrors && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Sending…' : 'Send magic link'}
      </button>
    </form>
  );
}
