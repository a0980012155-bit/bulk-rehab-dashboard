"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Card } from "./ui";

type ChartRow = {
  date: string;
  weight: number | null;
  calories: number | null;
  waist: number | null;
};

function TrendChart({
  title,
  dataKey,
  data,
  color,
  unit
}: {
  title: string;
  dataKey: keyof ChartRow;
  data: ChartRow[];
  color: string;
  unit: string;
}) {
  return (
    <Card className="h-72">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <span className="text-xs text-stone-500">{unit}</span>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} width={42} />
          <Tooltip />
          <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function DashboardCharts({ data }: { data: ChartRow[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <TrendChart title="體重趨勢" dataKey="weight" data={data} color="#5f7a61" unit="kg" />
      <TrendChart title="熱量趨勢" dataKey="calories" data={data} color="#d76f50" unit="kcal" />
      <TrendChart title="腰圍趨勢" dataKey="waist" data={data} color="#4f6f8f" unit="cm" />
    </div>
  );
}
