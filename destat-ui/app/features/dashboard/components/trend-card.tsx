import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

export default function TrendCard({
  title,
  value,
  trendValue,
  up = true,
  periodMessage,
}: {
  title: string;
  value: string;
  trendValue?: string;
  up?: boolean;
  periodMessage: string;
}) {
  const Icon = up ? TrendingUpIcon : TrendingDownIcon;
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        {trendValue && (
          <CardAction className="flex items-center gap-1 text-sm">
            <Icon className="size-4" />
            {trendValue}
          </CardAction>
        )}
      </CardHeader>
      <CardFooter className="text-sm text-muted-foreground">
        {periodMessage}
      </CardFooter>
    </Card>
  );
}
