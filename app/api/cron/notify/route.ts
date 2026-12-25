import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendLineMessage } from "@/lib/line";

export async function GET(request: Request) {
  // Vercel Cronからの正規アクセスかチェック（ローカルテスト時はCRON_SECRET未設定なら通過）
  const authHeader = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 現在の日本時間（JST）を取得し、そこから「明日」の日付を作る
  const nowJst = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }),
  );
  const tomorrow = new Date(nowJst);
  tomorrow.setDate(nowJst.getDate() + 1);

  const dayOfWeek = tomorrow.getDay(); // 0(日) 〜 6(土)
  const weekOfMonth = Math.ceil(tomorrow.getDate() / 7); // 第1〜第5週

  // 明日の曜日・週に一致するゴミをSupabaseから取得
  const { data: schedules, error } = await supabase
    .from("garbage_schedules")
    .select("*")
    .eq("day_of_week", dayOfWeek)
    .contains("weeks", [weekOfMonth]);

  if (error) {
    console.error("取得エラー:", error);
    return NextResponse.json({ error: "DB取得失敗" }, { status: 500 });
  }

  if (!schedules || schedules.length === 0) {
    return NextResponse.json({ message: "明日のゴミ出しはありません" });
  }

  const names = schedules.map((s) => `・${s.name}`).join("\n");
  const message = `🗑️ 明日のゴミ出しリマインド\n\n${names}\n\n忘れずに準備しましょう！`;

  await sendLineMessage(message);

  return NextResponse.json({ sent: true, count: schedules.length });
}
