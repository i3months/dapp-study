import { useAccount } from "wagmi";
import SurveyGrid from "~/features/survey/components/survey-grid";
import { useSurveys } from "~/features/survey/lib/use-surveys";

export default function MySurveys() {
  const { address } = useAccount();
  const { surveys, loading, error } = useSurveys();
  const mine = address
    ? surveys.filter((s) => s.owner?.toLowerCase() === address.toLowerCase())
    : [];
  return (
    <SurveyGrid
      title="My Surveys"
      subtitle="Surveys you have published"
      surveys={mine}
      loading={loading}
      error={error}
      emptyMessage={
        address ? "You have not created any survey" : "Connect your wallet"
      }
      linkToResult
    />
  );
}
