import { supabaseConfig } from './supabase-config.js';

export const supabaseEnabled = Boolean(supabaseConfig.url || supabaseConfig.publishableKey);

let clientPromise;

export function getSupabase() {
  clientPromise ??= import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm')
    .then(({ createClient }) => createClient(supabaseConfig.url, supabaseConfig.publishableKey, {
      auth: { flowType: 'pkce' },
    }))
    .catch(error => {
      clientPromise = undefined;
      throw error;
    });
  return clientPromise;
}
