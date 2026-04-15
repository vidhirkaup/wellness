'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import type { ActionState } from '@/lib/utils';

const SendMagicLinkSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export async function sendMagicLink(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const result = SendMagicLinkSchema.safeParse({ email: formData.get('email') });
  if (!result.success) {
    return {
      success: false,
      error: 'Invalid email address',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: result.data.email,
    options: {
      emailRedirectTo: `${process.env['NEXT_PUBLIC_APP_URL'] ?? ''}/auth/callback`,
    },
  });

  if (error) {
    console.error('Magic link error:', error.message);
    return { success: false, error: 'Failed to send magic link. Please try again.' };
  }

  return { success: true };
}
