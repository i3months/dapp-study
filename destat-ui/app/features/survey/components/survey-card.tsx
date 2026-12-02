import { EyeIcon, UsersIcon } from "lucide-react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

export interface SurveyCardProps {
  title: string;
  description: string;
  view: number;
  count: number;
  image: string;
  address: string;
  linkToResult?: boolean;
  finished?: boolean;
}

export default function SurveyCard({
  title,
  description,
  view,
  count,
  image,
  address,
  linkToResult = false,
  finished = false,
}: SurveyCardProps) {
  return (
    <Card className="max-w-92">
      <CardHeader>
        <div className="flex flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CardTitle className="line-clamp-1">{title}</CardTitle>
            {finished && (
              <span className="shrink-0 rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                Finished
              </span>
            )}
          </div>
          <div className="flex flex-row gap-2 shrink-0">
            <div className="flex flex-row items-center text-xs gap-0.5">
              <EyeIcon size={17} />
              {view}
            </div>
            <div className="flex flex-row items-center text-xs gap-0.5">
              <UsersIcon size={17} />
              {count}
            </div>
          </div>
        </div>
        <CardDescription className="line-clamp-2 min-h-10">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <img
          className="rounded-2xl w-full aspect-square object-cover"
          src={image}
          alt={title}
        />
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          {linkToResult ? (
            <Link to={`/survey/${address}/result`}>View Result</Link>
          ) : (
            <Link to={`/survey/${address}`}>Join</Link>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
