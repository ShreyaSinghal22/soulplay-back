// supabase.js
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY

// This client has admin privileges
export const supabase = createClient(supabaseUrl, supabaseKey)