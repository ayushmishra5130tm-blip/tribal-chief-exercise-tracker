import { createClient } from '@supabase/supabase-js'

// These will be provided by the user later via environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'REPLACE_WITH_SUPABASE_URL'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'REPLACE_WITH_SUPABASE_ANON_KEY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
