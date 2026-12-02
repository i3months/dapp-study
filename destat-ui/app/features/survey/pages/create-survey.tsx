import { useState } from "react";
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

interface Question {
  question: string;
  options: string[];
}

const emptyQuestion = (): Question => ({ question: "", options: [""] });

export default function CreateSurvey() {
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [image, setImage] = useState("");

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
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const createSurvey = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const survey = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      targetNumber: Number(formData.get("target")),
      pool: Number(formData.get("pool")),
      questions,
    };
    console.log(survey);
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
                placeholder="ex) 1 (KAIA)"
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

            <Button type="submit" className="w-full">
              Create
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
