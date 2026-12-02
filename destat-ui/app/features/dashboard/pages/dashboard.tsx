import TrendCard from "../components/trend-card";
import TrendChart, { type ChartData } from "../components/trend-chart";

const sampleData: ChartData[] = Array.from({ length: 14 }).map((_, i) => ({
  date: `2026-11-${String(i + 1).padStart(2, "0")}`,
  data: 180 + ((i * 7) % 20),
}));

export default function Dashboard() {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="grid grid-cols-3 gap-5 w-full">
        <TrendCard
          title="Total Visitors"
          value="1,234"
          trendValue="+12%"
          trendMessage="Trending up"
          periodMessage="last 7 days"
          up
        />
        <TrendCard
          title="Live Surveys"
          value="12"
          trendValue="+5%"
          trendMessage="Trending up"
          periodMessage="last 6 months"
          up
        />
        <TrendCard
          title="Finished Surveys"
          value="3"
          trendValue="-2%"
          trendMessage="Trending down"
          periodMessage="last 6 months"
          up={false}
        />
      </div>
      <div className="grid grid-cols-2 mt-5 gap-5 w-full">
        <TrendChart
          title="Visitors"
          description="daily visitor count"
          chartData={sampleData}
        />
        <TrendChart
          title="Surveys"
          description="daily created survey count"
          chartData={sampleData}
        />
      </div>
    </div>
  );
}
