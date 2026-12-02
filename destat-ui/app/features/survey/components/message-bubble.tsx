import { User2Icon } from "lucide-react";

export default function MessageBubble({
  sender,
  nickname,
  message,
}: {
  sender: boolean;
  nickname: string;
  message: string;
}) {
  if (sender) {
    return (
      <div className="flex flex-row items-center justify-end gap-1">
        <div className="flex flex-col justify-center items-end w-[70%]">
          <h1 className="font-extrabold text-xs">{nickname}</h1>
          <span className="text-xs bg-primary/30 px-3 py-1 rounded-2xl">
            {message}
          </span>
        </div>
        <User2Icon />
      </div>
    );
  }
  return (
    <div className="flex flex-row items-center gap-1">
      <User2Icon />
      <div className="flex flex-col justify-center w-[70%]">
        <h1 className="font-extrabold text-xs">{nickname}</h1>
        <span className="text-xs">{message}</span>
      </div>
    </div>
  );
}
