import { SendIcon } from "lucide-react";
import { Form } from "react-router";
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
import MessageBubble from "../components/message-bubble";

interface Question {
  question: string;
  options: string[];
}

const questions: Question[] = [
  {
    question: "오늘의 기분은 어떤가요?",
    options: ["매우 나쁨", "나쁨", "보통", "좋음", "매우 좋음"],
  },
  {
    question: "오늘 하루 스트레스 정도는?",
    options: ["전혀 없음", "조금 있음", "보통", "많음", "매우 많음"],
  },
  {
    question: "수면의 질은 어떤가요?",
    options: ["매우 나쁨", "나쁨", "보통", "좋음", "매우 좋음"],
  },
  {
    question: "하루 평균 운동 시간은?",
    options: ["하지 않음", "30분 미만", "1시간 미만", "1~2시간", "2시간 이상"],
  },
];

export default function Survey() {
  return (
    <div className="grid grid-cols-3 gap-3">
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle className="font-extrabold text-3xl">Sample Survey</CardTitle>
          <CardDescription>This is a sample survey description</CardDescription>
        </CardHeader>
        <CardContent className="overflow-y-auto h-[70vh]">
          <Form className="grid grid-cols-2 gap-x-4">
            {questions.map((q, i) => (
              <div key={i} className="flex flex-col">
                <span className="mt-5 mb-1 font-bold">{q.question}</span>
                {q.options.map((o, j) => (
                  <label key={j} className="flex items-center gap-1">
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
            <Button type="submit" className="col-span-2 w-full mt-5">
              Submit
            </Button>
          </Form>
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
