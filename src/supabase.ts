import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://yzbnikyarrtabdvzamsa.supabase.co";
const supabaseAnonKey = "sb_publishable_Mwz0nd1fTe7Eg22qkuib9A_yDlnnw1n";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);