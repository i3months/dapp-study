import { useEffect, useMemo, useState } from "react";
import { decodeEventLog, formatEther, parseEther } from "viem";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { Link } from "react-router";
import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { useEnsureChain } from "~/lib/use-ensure-chain";
import { SURVEY_FACTORY, SURVEY_FACTORY_ABI } from "../constant";
import { saveSurveyMetadata, type SurveyMetadata } from "../lib/offchain";

type Question = {
  question: string;
  options: string[];
};

const emptyQuestion = (): Question => ({ question: "", options: [""] });

export default function CreateSurvey() {
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState<File>();
  const [metadata, setMetadata] = useState<Omit<SurveyMetadata, "id">>();
  const [saveStatus, setSaveStatus] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const { data: minPool } = useReadContract({
    address: SURVEY_FACTORY,
    abi: SURVEY_FACTORY_ABI,
    functionName: "min_pool_amount",
  });
  const { data: minReward } = useReadContract({
    address: SURVEY_FACTORY,
    abi: SURVEY_FACTORY_ABI,
    functionName: "min_reward_amount",
  });
  const { address } = useAccount();
  const ensureChain = useEnsureChain();
  const {
    data: hash,
    writeContract,
    isPending,
    error: writeError,
  } = useWriteContract();
  const { data: receipt, isLoading: isConfirming } =
    useWaitForTransactionReceipt({ hash });

  // SurveyCreated 이벤트에서 새로 배포된 Survey 컨트랙트 주소를 꺼낸다
  const surveyAddress = useMemo(() => {
    if (!receipt) return undefined;
    for (const log of receipt.logs) {
      try {
        const event = decodeEventLog({
          abi: SURVEY_FACTORY_ABI,
          data: log.data,
          topics: log.topics,
        });
        if (event.eventName === "SurveyCreated") {
          return event.args.surveyAddress;
        }
      } catch {
        // SurveyFactory 이벤트가 아닌 로그는 무시
      }
    }
  }, [receipt]);

  // 컨트랙트 배포가 확정되면 이미지와 메타데이터를 Supabase에 저장
  useEffect(() => {
    if (!surveyAddress || !metadata) return;
    setSaveStatus("Saving survey metadata...");
    saveSurveyMetadata({ ...metadata, id: surveyAddress }, imageFile)
      .then(() => setSaveStatus("Survey metadata saved"))
      .catch((e) => {
        console.error(e);
        setSaveStatus("Failed to save metadata (survey is still on-chain)");
      });
  }, [surveyAddress]);

  const updateQuestion = (i: number, value: string) =>
    setQuestions((qs) =>
      qs.map((q, idx) => (idx === i ? { ...q, question: value } : q)),
    );
  const updateOption = (i: number, j: number, value: string) =>
    setQuestions((qs) =>
      qs.map((q, idx) =>
        idx === i
          ? { ...q, options: q.options.map((o, k) => (k === j ? value : o)) }
          : q,
      ),
    );
  const addQuestion = () => setQuestions((qs) => [...qs, emptyQuestion()]);
  const deleteQuestion = () =>
    setQuestions((qs) => (qs.length <= 1 ? qs : qs.slice(0, -1)));
  const addOption = (i: number) =>
    setQuestions((qs) =>
      qs.map((q, idx) => (idx === i ? { ...q, options: [...q.options, ""] } : q)),
    );
  const deleteOption = (i: number) =>
    setQuestions((qs) =>
      qs.map((q, idx) =>
        idx === i && q.options.length > 1
          ? { ...q, options: q.options.slice(0, -1) }
          : q,
      ),
    );

  const previewImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const createSurvey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(undefined);
    const formData = new FormData(e.currentTarget);
    if (!address) {
      setFormError("Please connect your wallet first");
      return;
    }
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const targetNumber = BigInt(formData.get("target") as string);
    const pool = formData.get("pool") as string;
    const value = parseEther(pool);

    // 컨트랙트의 require 조건을 미리 검사해 실패할 트랜잭션을 보내지 않는다
    if (minPool !== undefined && value < minPool) {
      setFormError(`Reward pool must be at least ${formatEther(minPool)} KAIA`);
      return;
    }
    if (minReward !== undefined && value / targetNumber < minReward) {
      setFormError(
        `Reward per respondent must be at least ${formatEther(minReward)} KAIA`,
      );
      return;
    }
    try {
      await ensureChain();
    } catch {
      setFormError("Please switch your wallet to Kaia Kairos testnet");
      return;
    }

    setMetadata({
      title,
      description,
      target_number: Number(targetNumber),
      reward_amount: Number(pool) / Number(targetNumber),
      questions,
      owner: address,
    });
    writeContract({
      address: SURVEY_FACTORY,
      abi: SURVEY_FACTORY_ABI,
      functionName: "createSurvey",
      args: [{ title, description, targetNumber, questions }],
      value,
    });
  };

  return (
    <div className="flex justify-center w-full">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Create Survey</CardTitle>
          <CardDescription>
            Build and publish a new survey to collect reliable responses
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-y-auto h-[70vh]">
          <form onSubmit={createSurvey} className="flex flex-col gap-2">
            <label className="flex flex-col gap-1">
              <h1 className="font-bold">Title</h1>
              <Input type="text" name="title" required />
            </label>
            <label className="flex flex-col gap-1">
              <h1 className="font-bold">Description</h1>
              <Input type="text" name="description" required />
            </label>
            <label className="flex flex-col gap-1">
              <h1 className="font-bold">Target Number</h1>
              <Input type="number" name="target" min={1} required />
            </label>
            <label className="flex flex-col gap-1">
              <h1 className="font-bold">Reward Pool Size</h1>
              <Input
                type="number"
                name="pool"
                step="any"
                min={0}
                placeholder={
                  minPool !== undefined
                    ? `min ${formatEther(minPool)} KAIA`
                    : "ex) 1 (KAIA)"
                }
                required
              />
            </label>

            <h1 className="font-bold mt-2">Questions</h1>
            {questions.map((q, i) => (
              <div key={i} className="flex flex-col gap-1 mb-3">
                <Input
                  type="text"
                  placeholder={`Question ${i + 1}`}
                  value={q.question}
                  onChange={(e) => updateQuestion(i, e.target.value)}
                  required
                />
                {q.options.map((o, j) => (
                  <div key={j} className="flex items-center gap-1 pl-4">
                    <Input
                      type="text"
                      placeholder={`Option ${j + 1}`}
                      value={o}
                      onChange={(e) => updateOption(i, j, e.target.value)}
                      required
                    />
                    {j === q.options.length - 1 && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => deleteOption(i)}
                          disabled={q.options.length <= 1}
                        >
                          <MinusIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => addOption(i)}
                        >
                          <PlusIcon />
                        </Button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))}
            <div className="flex justify-center items-center gap-2 mb-4">
              <Button
                type="button"
                variant="outline"
                onClick={deleteQuestion}
                disabled={questions.length <= 1}
              >
                <MinusIcon /> Question
              </Button>
              <Button type="button" variant="outline" onClick={addQuestion}>
                <PlusIcon /> Question
              </Button>
            </div>

            <h1 className="font-bold">Image</h1>
            <label className="flex justify-center items-center w-[300px] h-[300px] mx-auto mb-4 border-2 rounded-2xl cursor-pointer overflow-hidden">
              {image ? (
                <img src={image} className="object-cover w-full h-full" />
              ) : (
                <PlusIcon />
              )}
              <input
                type="file"
                accept="image/*"
                name="image"
                className="hidden"
                onChange={previewImage}
              />
            </label>

            <Button
              type="submit"
              className="w-full"
              disabled={isPending || isConfirming}
            >
              {isPending
                ? "Confirm in wallet..."
                : isConfirming
                  ? "Deploying survey..."
                  : "Create"}
            </Button>
            {(formError || writeError) && (
              <p className="text-sm text-red-500 break-all">
                {formError ?? writeError?.message.split("\n")[0]}
              </p>
            )}
            {surveyAddress && (
              <p className="text-sm">
                Survey deployed at{" "}
                <Link
                  to={`/survey/${surveyAddress}`}
                  className="font-mono underline break-all"
                >
                  {surveyAddress}
                </Link>
              </p>
            )}
            {saveStatus && (
              <p className="text-sm text-muted-foreground">{saveStatus}</p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
