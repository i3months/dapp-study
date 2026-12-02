import { useEffect, useState } from "react";
import SurveyCard from "../components/survey-card";
import { DEFAULT_IMAGE } from "../constant";
import { fetchSurveyRows, type SurveyRow } from "../lib/offchain";
import { fetchSurveys, type OnchainSurvey } from "../lib/onchain";

export default function AllSurveys() {
  const [surveys, setSurveys] = useState<OnchainSurvey[]>([]);
  const [rows, setRows] = useState<Map<string, SurveyRow>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    fetchSurveys()
      .then((list) => setSurveys(list.reverse()))
      .catch((e) => {
        console.error(e);
        setError("Failed to load surveys from the chain");
      })
      .finally(() => setLoading(false));
    // 이미지, 조회수 같은 오프체인 메타데이터는 Supabase에서 가져와 합친다
    fetchSurveyRows()
      .then(setRows)
      .catch((e) => console.error("Failed to load survey metadata", e));
  }, []);

  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-2xl font-extrabold">Live Surveys</h1>
        <span className="font-light">Join the surveys!</span>
        {loading && <span className="text-sm mt-2">Loading...</span>}
        {error && <span className="text-sm mt-2 text-red-500">{error}</span>}
        {!loading && !error && surveys.length === 0 && (
          <span className="text-sm mt-2">No surveys yet</span>
        )}
      </div>
      {surveys.map((survey) => {
        const row = rows.get(survey.address.toLowerCase());
        return (
          <SurveyCard
            key={survey.address}
            title={survey.title}
            description={survey.description}
            view={row?.view ?? 0}
            count={survey.count}
            image={row?.image ?? DEFAULT_IMAGE}
            address={survey.address}
          />
        );
      })}
    </div>
  );
}
