import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../database.types";

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const key: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && key);

// 환경변수가 없으면 placeholder로 생성해 앱 전체가 죽지 않도록 하고, 각 호출부에서 에러를 처리한다
export const supabase = createClient<Database>(
  url || "http://localhost:54321",
  key || "public-anon-key",
);
