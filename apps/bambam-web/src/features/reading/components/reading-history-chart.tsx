"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useReadingHistory } from "../hooks/use-reading-history";

/** 24h 히스토리 라인차트. 온도와 습도를 동일 X축에 두 줄로 표시한다. */
export function ReadingHistoryChart() {
  const { data, isLoading, isError } = useReadingHistory("24h");

  const series = useMemo(() => {
    if (!data) return [];
    return data.items.map((r) => ({
      time: new Date(r.recordedAt).getTime(),
      tempC: r.tempC,
      humidity: r.humidity,
    }));
  }, [data]);

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">최근 24시간</h2>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">데이터 조회 실패</p>
      ) : series.length === 0 ? (
        <p className="text-sm text-muted-foreground">표시할 데이터가 없습니다.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 5, right: 8, bottom: 5, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="time"
                type="number"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(v: number) =>
                  new Date(v).toLocaleTimeString("ko-KR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                }
                fontSize={11}
              />
              <YAxis yAxisId="temp" orientation="left" fontSize={11} domain={["auto", "auto"]} />
              <YAxis yAxisId="humidity" orientation="right" fontSize={11} domain={[0, 100]} hide />
              <Tooltip
                labelFormatter={(v: number) => new Date(v).toLocaleString("ko-KR")}
                formatter={(value: number, name: string) => [
                  name === "tempC" ? `${value.toFixed(1)}°C` : `${value.toFixed(0)}%`,
                  name === "tempC" ? "온도" : "습도",
                ]}
              />
              <Line
                yAxisId="temp"
                type="monotone"
                dataKey="tempC"
                stroke="#ef4444"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="humidity"
                type="monotone"
                dataKey="humidity"
                stroke="#3b82f6"
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
