import { useEffect, useState } from "react";
import { SendIcon } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { formatEther, type Address } from "viem";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { useEnsureChain } from "~/lib/use-ensure-chain";
import MessageBubble from "../components/message-bubble";
import SurveyResultView from "../components/survey-result-view";
import { SURVEY_ABI } from "../constant";
import { saveAnswer } from "../lib/offchain";
import { supabase } from "~/lib/supabase";
import type { Route } from "./+types/survey";

// 상세 페이지 진입 시 조회수 증가
export const loader = async ({ params }: Route.LoaderArgs) => {
  const { error } = await supabase.rpc("increment_survey_view", {
    p_id: params.surveyId.toLowerCase(),
  });
  if (error) console.error("increment_survey_view failed:", error.message);
  return null;
};

export default function Survey({ params }: Route.ComponentProps) {
  const surveyAddress = params.surveyId as Address;
  const contract = { address: surveyAddress, abi: SURVEY_ABI } as const;
  const navigate = useNavigate();
  const { address } = useAccount();
  const ensureChain = useEnsureChain();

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
  const { data: answers, refetch: refetchAnswers } = useReadContract({
    ...contract,
    functionName: "getAnswers",
  });

  const {
    data: hash,
    writeContract,
    isPending,
    error: writeError,
  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });
  const [formError, setFormError] = useState<string>();
  const [submitted, setSubmitted] = useState<number[]>([]);

  const count = answers?.length ?? 0;
  const finished = target !== undefined && BigInt(count) >= target;
  const answered =
    !!address &&
    !!answers?.some(
      (a) => a.respondent.toLowerCase() === address.toLowerCase(),
    );

  // 응답 트랜잭션이 확정되면 Supabase에 응답을 기록하고 결과 페이지로 이동
  useEffect(() => {
    if (!isSuccess || !hash || !address) return;
    saveAnswer({
      survey_id: surveyAddress,
      respondent: address,
      answers: submitted,
      tx_hash: hash,
    })
      .catch((e) => console.error("Failed to save answer off-chain", e))
      .finally(() =>
        refetchAnswers().then(() =>
          navigate(`/survey/${surveyAddress}/result`),
        ),
      );
  }, [isSuccess]);

  const submitAnswer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(undefined);
    if (!address) {
      setFormError("Please connect your wallet before submitting");
      return;
    }
    if (!questions) return;
    const formData = new FormData(e.currentTarget);
    const selected = questions.map((_, i) => formData.get(i.toString()));
    if (selected.some((v) => v === null)) {
      setFormError("Please answer every question");
      return;
    }
    try {
      await ensureChain();
    } catch {
      setFormError("Please switch your wallet to Kaia Kairos testnet");
      return;
    }
    const answerList = selected.map(Number);
    setSubmitted(answerList);
    writeContract({
      ...contract,
      functionName: "submitAnswer",
      args: [{ respondent: address, answers: answerList }],
    });
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle className="font-extrabold text-3xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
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
            <Link
              to={`/survey/${surveyAddress}/result`}
              className="underline ml-auto"
            >
              View results
            </Link>
          </div>
        </CardHeader>
        <CardContent className="overflow-y-auto h-[66vh]">
          {isLoading && <p>Loading...</p>}
          {questions && answers && (answered || finished) ? (
            <>
              <h1 className="font-semibold text-xl pb-4">
                {answered
                  ? "You already answered this survey"
                  : "This survey has ended"}
              </h1>
              <SurveyResultView questions={questions} answers={answers} />
            </>
          ) : (
            questions && (
              <form onSubmit={submitAnswer} className="grid grid-cols-2 gap-x-4">
                {questions.map((q, i) => (
                  <div key={i} className="flex flex-col">
                    <span className="mt-5 mb-1 font-bold">
                      Q{i + 1}. {q.question}
                    </span>
                    {q.options.map((o, j) => (
                      <label
                        key={j}
                        className="flex items-center gap-1 cursor-pointer"
                      >
                        <Input
                          type="radio"
                          name={i.toString()}
                          value={j.toString()}
                          className="hidden peer"
                        />
                        <span className="w-4 h-4 rounded-full border-2 peer-checked:bg-primary" />
                        <span className="font-semibold">{o}</span>
                      </label>
                    ))}
                  </div>
                ))}
                <Button
                  type="submit"
                  className="col-span-2 w-full mt-5"
                  disabled={isPending || isConfirming}
                >
                  {isPending
                    ? "Confirm in wallet..."
                    : isConfirming
                      ? "Submitting..."
                      : "Submit"}
                </Button>
                {(formError || writeError) && (
                  <p className="col-span-2 text-sm text-red-500 mt-2 break-all">
                    {formError ?? writeError?.message.split("\n")[0]}
                  </p>
                )}
              </form>
            )
          )}
        </CardContent>
      </Card>
      <Card className="col-span-1 flex flex-col">
        <CardHeader>
          <CardTitle>Live Chat</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5 overflow-y-auto h-[62vh]">
          {Array.from({ length: 10 }).map((_, i) => (
            <MessageBubble
              key={i}
              sender={i % 2 == 0}
              nickname="Nickname"
              message="this is a sample message"
            />
          ))}
        </CardContent>
        <CardFooter className="w-full">
          <form className="flex flex-row items-center relative w-full">
            <input
              type="text"
              placeholder="type a message..."
              className="border w-full h-8 rounded-2xl px-2 text-xs"
            />
            <Button className="w-6 h-6 absolute right-2">
              <SendIcon />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
