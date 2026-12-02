import { useEffect, useState } from "react";
import { DateTime } from "luxon";
import { fetchAnswerDates } from "~/features/survey/lib/offchain";
import { useSurveys } from "~/features/survey/lib/use-surveys";
import TrendCard from "../components/trend-card";
import TrendChart, { type ChartData } from "../components/trend-chart";

const DAYS = 14;

// 최근 14일 동안 날짜별 개수를 센다
function countByDay(dates: string[]): ChartData[] {
  const today = DateTime.now().startOf("day");
  const buckets = Array.from({ length: DAYS }).map((_, i) =>
    today.minus({ days: DAYS - 1 - i }).toISODate()!,
  );
  const counts = new Map(buckets.map((d) => [d, 0]));
  for (const date of dates) {
    const day = DateTime.fromISO(date).toISODate();
    if (day && counts.has(day)) counts.set(day, counts.get(day)! + 1);
  }
  return buckets.map((date) => ({ date, data: counts.get(date)! }));
}

// 이번 주(최근 7일)와 지난 주를 비교한 증감률
function weeklyTrend(chart: ChartData[]) {
  const sum = (xs: ChartData[]) => xs.reduce((acc, x) => acc + x.data, 0);
  const lastWeek = sum(chart.slice(0, 7));
  const thisWeek = sum(chart.slice(7));
  const diff = lastWeek
    ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
    : thisWeek
      ? 100
      : 0;
  return { value: `${diff >= 0 ? "+" : ""}${diff}%`, up: diff >= 0 };
}

export default function Dashboard() {
  const { surveys, loading } = useSurveys();
  const [answerDates, setAnswerDates] = useState<string[]>([]);

  useEffect(() => {
    fetchAnswerDates()
      .then(setAnswerDates)
      .catch((e) => console.error("Failed to load answers", e));
  }, []);

  const live = surveys.filter((s) => !s.finished).length;
  const finished = surveys.length - live;
  const responses = surveys.reduce((acc, s) => acc + s.count, 0);
  const views = surveys.reduce((acc, s) => acc + s.view, 0);

  const surveyChart = countByDay(
    surveys.flatMap((s) => (s.createdAt ? [s.createdAt] : [])),
  );
  const answerChart = countByDay(answerDates);
  const surveyTrend = weeklyTrend(surveyChart);
  const answerTrend = weeklyTrend(answerChart);
  const fmt = (n: number) => (loading ? "-" : n.toLocaleString());

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="grid grid-cols-4 gap-5 w-full">
        <TrendCard
          title="Live Surveys"
          value={fmt(live)}
          trendValue={surveyTrend.value}
          up={surveyTrend.up}
          periodMessage="new surveys vs last week"
        />
        <TrendCard
          title="Finished Surveys"
          value={fmt(finished)}
          periodMessage="reached target responses"
        />
        <TrendCard
          title="Total Responses"
          value={fmt(responses)}
          trendValue={answerTrend.value}
          up={answerTrend.up}
          periodMessage="responses vs last week"
        />
        <TrendCard
          title="Total Views"
          value={fmt(views)}
          periodMessage="survey page views"
        />
      </div>
      <div className="grid grid-cols-2 mt-5 gap-5 w-full">
        <TrendChart
          title="Created Surveys"
          description={`daily created survey count (last ${DAYS} days)`}
          chartData={surveyChart}
        />
        <TrendChart
          title="Responses"
          description={`daily submitted response count (last ${DAYS} days)`}
          chartData={answerChart}
        />
      </div>
    </div>
  );
}
