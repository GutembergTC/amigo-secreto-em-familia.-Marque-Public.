
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(
  supabaseUrl || "https://kpfpjplicbxzjmzpwaxs.supabase.co",
  supabaseAnonKey || "SUA_CHAVE_PUBLICA_ANON"
);
