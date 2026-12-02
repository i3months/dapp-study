import SurveyGrid from "../components/survey-grid";
import { useSurveys } from "../lib/use-surveys";

export default function AllSurveys() {
  const { surveys, loading, error } = useSurveys();
  return (
    <SurveyGrid
      title="Live Surveys"
      subtitle="Join the surveys!"
      surveys={surveys.filter((s) => !s.finished)}
      loading={loading}
      error={error}
    />
  );
}
