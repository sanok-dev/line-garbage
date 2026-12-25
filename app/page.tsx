import { Suspense } from "react";
import { supabase } from "@/lib/supabase";
import { deleteSchedule, sendTestNotification } from "@/app/actions";

import { ScheduleForm } from "@/app/components/ScheduleForm";

const DAYS = ["日", "月", "火", "水", "木", "金", "土"];

const formatWeeks = (targetWeeks: number[]) => {
  if (targetWeeks.length === 5) return "毎週";
  return `第${targetWeeks.join("・")}`;
};

async function ScheduleList() {
  const { data: schedules, error } = await supabase
    .from("garbage_schedules")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("取得エラー:", error.message, error.code, error.details);
  }

  if (!schedules || schedules.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        まだ登録がありません
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {schedules.map((item) => (
        <li
          key={item.id}
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
        >
          <div>
            <p className="font-semibold text-slate-800">{item.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatWeeks(item.weeks)} {DAYS[item.day_of_week]}曜日
            </p>
          </div>
          <form action={deleteSchedule.bind(null, item.id)}>
            <button
              type="submit"
              className="rounded-md px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
            >
              削除
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4 text-slate-800">
      <div className="mx-auto max-w-xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">
            ゴミの日リマインダー設定
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            登録したゴミの日の前日夜にLINEへ通知が届きます。
          </p>
        </header>
        {/* <header> のすぐ下などに追加 */}
        <form action={sendTestNotification}>
          <button
            type="submit"
            className="rounded-lg bg-[#06C755] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          >
            LINEにテスト通知を送る
          </button>
        </form>

        <ScheduleForm />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">登録済みのスケジュール</h2>
          <Suspense
            fallback={
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-400">
                読み込み中...
              </p>
            }
          >
            <ScheduleList />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
