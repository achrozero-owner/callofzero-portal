import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cfg = window.COZ_CONFIG || {};
if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.startsWith("PASTE_") || !cfg.SUPABASE_ANON_KEY || cfg.SUPABASE_ANON_KEY.startsWith("PASTE_")) {
  console.warn("Set Supabase URL and publishable/anon key in config.js.");
}
export const supabase = createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);