import { supabase } from "@/lib/supabase";

// Daily Vercel cron (vercel.json): one tiny query so the free-tier Supabase project never idles into a pause.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // Vercel sends this header when CRON_SECRET is set; until then the route stays open (it only reads one id).
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { error } = await supabase.from("archive").select("id").limit(1);
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  return Response.json({ ok: true, at: new Date().toISOString() });
}
