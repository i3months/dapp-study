import { useAccount } from "wagmi";
import SurveyGrid from "~/features/survey/components/survey-grid";
import { useSurveys } from "~/features/survey/lib/use-surveys";

export default function MyResponses() {
  const { address } = useAccount();
  const { surveys, loading, error } = useSurveys();
  const answered = address
    ? surveys.filter((s) =>
        s.respondents.some((r) => r.toLowerCase() === address.toLowerCase()),
      )
    : [];
  return (
    <SurveyGrid
      title="My Responses"
      subtitle="Surveys you have answered"
      surveys={answered}
      loading={loading}
      error={error}
      emptyMessage={
        address ? "You have not answered any survey" : "Connect your wallet"
      }
      linkToResult
    />
  );
}
