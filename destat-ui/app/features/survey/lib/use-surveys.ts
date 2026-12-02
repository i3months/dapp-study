import { useEffect, useState } from "react";
import { DEFAULT_IMAGE } from "../constant";
import { fetchSurveyRows, type SurveyRow } from "./offchain";
import { fetchSurveys, type OnchainSurvey } from "./onchain";

export interface SurveyItem extends OnchainSurvey {
  image: string;
  view: number;
  owner?: string;
  createdAt?: string;
  finished: boolean;
}

// 온체인 설문 목록에 Supabase 메타데이터(이미지, 조회수, 작성자)를 합쳐 반환한다
export function useSurveys() {
  const [surveys, setSurveys] = useState<OnchainSurvey[]>([]);
  const [rows, setRows] = useState<Map<string, SurveyRow>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    fetchSurveys()
      .then((list) => setSurveys([...list].reverse()))
      .catch((e) => {
        console.error(e);
        setError("Failed to load surveys from the chain");
      })
      .finally(() => setLoading(false));
    fetchSurveyRows()
      .then(setRows)
      .catch((e) => console.error("Failed to load survey metadata", e));
  }, []);

  const items: SurveyItem[] = surveys.map((survey) => {
    const row = rows.get(survey.address.toLowerCase());
    return {
      ...survey,
      image: row?.image ?? DEFAULT_IMAGE,
      view: row?.view ?? 0,
      owner: row?.owner,
      createdAt: row?.created_at,
      finished: survey.count >= survey.targetNumber,
    };
  });

  return { surveys: items, loading, error };
}
