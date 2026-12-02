import SurveyGrid from "../components/survey-grid";
import { useSurveys } from "../lib/use-surveys";

export default function AllSurveys() {
  const { surveys, loading, error } = useSurveys();
  return (
    <SurveyGrid
      title="All Surveys"
      subtitle="Join the surveys!"
      surveys={surveys}
      loading={loading}
      error={error}
    />
  );
}
