-- RLS: 누구나 조회 가능, 익명(anon) 키로 설문/응답 메타데이터 등록 가능
ALTER TABLE "survey" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "answer" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "survey_select" ON "survey" FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
CREATE POLICY "survey_insert" ON "survey" FOR INSERT TO anon, authenticated WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY "answer_select" ON "answer" FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
CREATE POLICY "answer_insert" ON "answer" FOR INSERT TO anon, authenticated WITH CHECK (true);
--> statement-breakpoint
-- 설문 상세 페이지 진입 시 조회수 증가 (RLS를 우회하도록 security definer)
CREATE OR REPLACE FUNCTION public.increment_survey_view(p_id varchar)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.survey SET view = view + 1 WHERE id = p_id;
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.increment_survey_view(varchar) TO anon, authenticated;
--> statement-breakpoint
-- 설문 대표 이미지 저장용 public 버킷
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;
--> statement-breakpoint
CREATE POLICY "images_select" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'images');
--> statement-breakpoint
CREATE POLICY "images_insert" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'images');
