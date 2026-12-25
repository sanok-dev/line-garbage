"use client";

import { useState, useTransition } from "react";
import { addSchedule } from "@/app/actions";

const DAYS = ["日", "月", "火", "水", "木", "金", "土"];
const ALL_WEEKS = [1, 2, 3, 4, 5];

export function ScheduleForm() {
  const [name, setName] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [weeks, setWeeks] = useState<number[]>(ALL_WEEKS);
  const [isPending, startTransition] = useTransition();

  const toggleWeek = (week: number) => {
    setWeeks((prev) =>
      prev.includes(week)
        ? prev.filter((w) => w !== week)
        : [...prev, week].sort((a, b) => a - b),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || weeks.length === 0) return;

    startTransition(async () => {
      await addSchedule(name, dayOfWeek, weeks);
      setName("");
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label className="block text-sm font-medium text-slate-700">
          ゴミの種類
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例：燃えるゴミ、プラスチック"
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">曜日</label>
        <div className="mt-1.5 grid grid-cols-7 gap-1.5">
          {DAYS.map((day, index) => (
            <button
              key={day}
              type="button"
              onClick={() => setDayOfWeek(index)}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                dayOfWeek === index
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">
            対象の週
          </label>
          <button
            type="button"
            onClick={() => setWeeks(ALL_WEEKS)}
            className="text-xs font-medium text-emerald-600 hover:underline"
          >
            すべて選択（毎週）
          </button>
        </div>
        <div className="mt-1.5 flex gap-2">
          {ALL_WEEKS.map((week) => (
            <button
              key={week}
              type="button"
              onClick={() => toggleWeek(week)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                weeks.includes(week)
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              第{week}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending || !name.trim() || weeks.length === 0}
        className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "登録中..." : "登録する"}
      </button>
    </form>
  );
}
