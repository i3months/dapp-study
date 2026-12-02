import { Link } from "react-router";
import { formatEther, type Address } from "viem";
import { useReadContract } from "wagmi";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import SurveyResultView from "../components/survey-result-view";
import { SURVEY_ABI } from "../constant";
import type { Route } from "./+types/survey-result";

export default function SurveyResult({ params }: Route.ComponentProps) {
  const address = params.surveyId as Address;
  const contract = { address, abi: SURVEY_ABI } as const;
  const { data: title } = useReadContract({ ...contract, functionName: "title" });
  const { data: description } = useReadContract({
    ...contract,
    functionName: "description",
  });
  const { data: target } = useReadContract({
    ...contract,
    functionName: "targetNumber",
  });
  const { data: reward } = useReadContract({
    ...contract,
    functionName: "rewardAmount",
  });
  const { data: questions, isLoading } = useReadContract({
    ...contract,
    functionName: "getQuestions",
  });
  const { data: answers } = useReadContract({
    ...contract,
    functionName: "getAnswers",
  });

  const count = answers?.length ?? 0;
  const finished = target !== undefined && BigInt(count) >= target;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="font-extrabold text-3xl">
              {title ?? "Survey Result"}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <Button asChild variant="outline">
            <Link to={`/survey/${address}`}>Back to survey</Link>
          </Button>
        </div>
        <div className="flex gap-6 text-sm pt-2">
          <span>
            Responses <b>{count}</b>
            {target !== undefined && ` / ${target}`}
          </span>
          {reward !== undefined && (
            <span>
              Reward <b>{formatEther(reward)} KAIA</b>
            </span>
          )}
          <span className={finished ? "text-red-500" : "text-green-600"}>
            {finished ? "Finished" : "Live"}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading && <p>Loading...</p>}
        {questions && answers && (
          <SurveyResultView questions={questions} answers={answers} />
        )}
        {answers && count === 0 && (
          <p className="text-muted-foreground mt-4">No responses yet.</p>
        )}
      </CardContent>
    </Card>
  );
}
