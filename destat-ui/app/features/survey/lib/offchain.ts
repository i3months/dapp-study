import type { Database } from "../../../../database.types";
import { supabase } from "~/lib/supabase";

export type SurveyRow = Database["public"]["Tables"]["survey"]["Row"];
export type SurveyMetadata = Database["public"]["Tables"]["survey"]["Insert"];

// 대표 이미지를 Storage(images 버킷)에 올리고 survey 테이블에 메타데이터를 저장한다
export async function saveSurveyMetadata(
  metadata: SurveyMetadata,
  imageFile?: File,
) {
  let image: string | null = null;
  if (imageFile) {
    const ext = imageFile.name.split(".").pop() ?? "png";
    const path = `${metadata.id}.${ext}`;
    const { data, error } = await supabase.storage
      .from("images")
      .upload(path, imageFile, { upsert: true });
    if (error) throw error;
    image = supabase.storage.from("images").getPublicUrl(data.path).data
      .publicUrl;
  }
  const { error } = await supabase
    .from("survey")
    .insert({ ...metadata, id: metadata.id.toLowerCase(), image });
  if (error) throw error;
}

// 주소(소문자) -> survey row
export async function fetchSurveyRows(): Promise<Map<string, SurveyRow>> {
  const { data, error } = await supabase.from("survey").select("*");
  if (error) throw error;
  return new Map(data.map((row) => [row.id.toLowerCase(), row]));
}

export async function saveAnswer(answer: {
  survey_id: string;
  respondent: string;
  answers: number[];
  tx_hash: string;
}) {
  const { error } = await supabase
    .from("answer")
    .insert({ ...answer, survey_id: answer.survey_id.toLowerCase() });
  if (error) throw error;
}

export async function fetchAnswerDates(): Promise<string[]> {
  const { data, error } = await supabase.from("answer").select("created_at");
  if (error) throw error;
  return data.map((row) => row.created_at);
}
