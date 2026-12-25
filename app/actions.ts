"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { sendLineMessage } from "@/lib/line";

export async function addSchedule(
  name: string,
  dayOfWeek: number,
  weeks: number[],
) {
  if (!name.trim() || weeks.length === 0) return;

  const { error } = await supabase.from("garbage_schedules").insert({
    name: name.trim(),
    day_of_week: dayOfWeek,
    weeks,
  });

  if (error) {
    console.error("登録エラー:", error);
    throw new Error("スケジュールの登録に失敗しました");
  }

  revalidatePath("/");
}

export async function deleteSchedule(id: number) {
  const { error } = await supabase
    .from("garbage_schedules")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("削除エラー:", error);
    throw new Error("スケジュールの削除に失敗しました");
  }

  revalidatePath("/");
}
export async function sendTestNotification() {
  await sendLineMessage("🗑️ ゴミの日リマインダーのテスト通知です！");
}
