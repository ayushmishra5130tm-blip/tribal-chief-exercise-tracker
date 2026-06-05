import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Only initialise the client when both env vars are valid URLs / keys.
// This prevents a build-time crash when deploying to Vercel without credentials.
function createSupabaseClient(): SupabaseClient | null {
  if (
    supabaseUrl &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey &&
    supabaseAnonKey.length > 10
  ) {
    return createClient(supabaseUrl, supabaseAnonKey)
  }
  return null
}

export const supabase = createSupabaseClient()
