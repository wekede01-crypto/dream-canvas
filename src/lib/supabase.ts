import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// ⚠️ 注意这里必须是 export const，不能光写 const
export const supabase = createClient(supabaseUrl, supabaseKey);