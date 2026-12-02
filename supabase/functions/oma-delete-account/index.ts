// Oma's Cookbook: lets a signed-in person delete their cookbook account from inside the app
// (an App Store requirement). The sign-in is shared with Ken's other apps (Family Quiz and friends),
// so this always removes the person's cookbook access, and deletes the sign-in itself only when no
// other app has data for it. Deleting it in that case would also wipe their data in the other app.
// Recipes are the family's cookbook, not personal data, so they stay.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData } = await admin.auth.getUser(token);
  const user = userData?.user;
  if (!user) return json({ error: "Please sign in first." }, 401);

  try {
    if (user.email) {
      const { error } = await admin.from("oma_editors").delete().eq("email", user.email.toLowerCase());
      if (error) throw error;
    }
    const { error: callsError } = await admin.from("oma_ai_calls").delete().eq("user_id", user.id);
    if (callsError) console.warn("oma_ai_calls", callsError);

    const { data: elsewhere, error: checkError } = await admin.rpc("oma_user_in_other_apps", { p_user: user.id });
    if (checkError) throw checkError;
    if (elsewhere !== false) {
      // Used by another app (or we couldn't tell): keep the sign-in, cookbook access is gone.
      return json({ deleted: "cookbook_access" });
    }
    const { error: delError } = await admin.auth.admin.deleteUser(user.id);
    if (delError) throw delError;
    return json({ deleted: "account" });
  } catch (err) {
    console.error(err);
    return json({ error: "Couldn't delete the account just now. Please try again, or ask Ken." }, 500);
  }
});
