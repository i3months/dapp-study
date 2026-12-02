import SurveyCard from "./survey-card";
import type { SurveyItem } from "../lib/use-surveys";

export default function SurveyGrid({
  title,
  subtitle,
  surveys,
  loading,
  error,
  emptyMessage = "No surveys yet",
  linkToResult = false,
}: {
  title: string;
  subtitle: string;
  surveys: SurveyItem[];
  loading: boolean;
  error?: string;
  emptyMessage?: string;
  linkToResult?: boolean;
}) {
  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="flex flex-col justify-center items-center text-center">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <span className="font-light">{subtitle}</span>
        {loading && <span className="text-sm mt-2">Loading...</span>}
        {error && <span className="text-sm mt-2 text-red-500">{error}</span>}
        {!loading && !error && surveys.length === 0 && (
          <span className="text-sm mt-2 text-muted-foreground">
            {emptyMessage}
          </span>
        )}
      </div>
      {surveys.map((survey) => (
        <SurveyCard
          key={survey.address}
          title={survey.title}
          description={survey.description}
          view={survey.view}
          count={survey.count}
          image={survey.image}
          address={survey.address}
          linkToResult={linkToResult || survey.finished}
          finished={survey.finished}
        />
      ))}
    </div>
  );
}
