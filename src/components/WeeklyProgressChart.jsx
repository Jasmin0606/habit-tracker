import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import useLocalStorage from "../hooks/useLocalStorage";
import PageWrapper from "./layout/PageWrapper";

const WeeklyProgressChart = () => {
  const { habitId } = useParams();
  const navigate = useNavigate();
  const [habits] = useLocalStorage("habits", []);
  const habit = habits.find(h => h.id === parseInt(habitId));
  const today = new Date();

  // Generate data for last 7 days
  const getWeeklyData = () => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const key = d.toISOString().split("T")[0];
      const count = Number(habit.history?.[key] || 0);
      return {
        date: d.toLocaleDateString("en-US", { weekday: "short" }),
        completed: count > 0 ? 1 : 0,
        count,
      };
    });
  };

  // Generate data for last 28 days (7 rows x 4 columns, fill by column -> weeks vertically)
  const getMonthlyData = () => {
    // helper to get ISO key
    const isoKey = (d) => d.toISOString().split("T")[0];

    // build array of dates oldest -> newest
    const days = Array.from({ length: 28 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (27 - i));
      const key = isoKey(d);
      const cnt = Number(habit.history?.[key] || 0);
      return { iso: key, dateObj: d, count: cnt, completed: cnt > 0 };
    });

    // For intensity, we can use the day's own count (clamped) or rolling window sum; keep simple: clamp day's count to 0..4
    const getIntensity = (index) => {
      const c = days[index].count || 0;
      return Math.min(4, c);
    };

    return days.map((d, i) => ({ ...d, intensity: getIntensity(i) }));
  };

  const weeklyData = getWeeklyData();
  const completedDays = weeklyData.filter((d) => d.completed).length;
  const percentage = Math.round((completedDays / 7) * 100);

  return (
    <PageWrapper className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-md w-full max-w-md mx-auto">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
          >
            ←
          </button>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {habit?.name} — Weekly Progress
          </h3>
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {completedDays}/7 days
        </span>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={weeklyData}>
          <XAxis dataKey="date" />
          <YAxis hide domain={[0, 1]} />
          <Tooltip
            cursor={{ fill: "transparent" }}
            formatter={(value) => (value ? "Completed" : "Missed")}
          />
          <Bar
            dataKey="completed"
            fill={habit.color || "#4ade80"}
            radius={[10, 10, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-3 text-center text-sm">
        <p className="text-gray-600 dark:text-gray-300">
          Weekly Completion:{" "}
          <span className="font-semibold text-green-500">{percentage}%</span>
        </p>
        {percentage === 100 && (
          <p className="text-yellow-500 font-medium mt-1">🔥 Great job! Perfect week!</p>
        )}
        {percentage < 100 && percentage >= 60 && (
          <p className="text-green-500 mt-1">🌿 Keep it up!</p>
        )}
        {percentage < 60 && (
          <p className="text-gray-400 mt-1">✨ Small steps matter!</p>
        )}
  </div>

      {/* Calendar heatmap: 7 columns x 4 rows (last 28 days) */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Recent activity</h4>
  <div className="grid grid-cols-7 gap-1 justify-center">
          {getMonthlyData().map((d) => {
            // GitHub-like green palette (0..4)
            const palette = [
              "#ebedf0",
              "#c6e48b",
              "#7bc96f",
              "#239a3b",
              "#196127",
            ];
            const bg = palette[d.intensity] || palette[0];
            const dateLabel = d.dateObj.toLocaleDateString();
            return (
              <div key={d.iso} className="relative group">
                <div
                  aria-hidden
                  className={`w-6 h-6 rounded-sm border flex items-center justify-center ${d.intensity === 0 ? 'border-gray-200 dark:border-gray-700' : 'border-transparent'}`}
                  style={{ background: bg }}
                >
                  <span className={`${d.intensity >= 2 ? 'text-white' : 'text-gray-700 dark:text-gray-100'} text-[10px] font-medium`}>{d.dateObj.getDate()}</span>
                </div>
                {/* Tooltip on hover */}
                <div className="pointer-events-none absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                    {dateLabel} — {d.count} {d.count === 1 ? 'completion' : 'completions'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <span className="text-sm">Low</span>
            <div className="flex items-center gap-1">
              <span className="w-4 h-4 inline-block rounded-sm" style={{ background: '#ebedf0' }} />
              <span className="w-4 h-4 inline-block rounded-sm" style={{ background: '#c6e48b' }} />
              <span className="w-4 h-4 inline-block rounded-sm" style={{ background: '#7bc96f' }} />
              <span className="w-4 h-4 inline-block rounded-sm" style={{ background: '#239a3b' }} />
              <span className="w-4 h-4 inline-block rounded-sm" style={{ background: '#196127' }} />
            </div>
            <span className="text-sm">High</span>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default WeeklyProgressChart;
