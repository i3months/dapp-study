import SurveyGrid from "~/features/survey/components/survey-grid";
import { useSurveys } from "~/features/survey/lib/use-surveys";

export default function FinishedSurveys() {
  const { surveys, loading, error } = useSurveys();
  return (
    <SurveyGrid
      title="Finished Surveys"
      subtitle="Surveys that reached their target"
      surveys={surveys.filter((s) => s.finished)}
      loading={loading}
      error={error}
      emptyMessage="No finished surveys yet"
      linkToResult
    />
  );
}
