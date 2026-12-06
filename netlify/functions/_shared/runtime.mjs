export const A1_SITE_URL = "https://a-1bestmoving.netlify.app";
// HURKL booking database (Supabase Hurkl-production edge function a1-bookings), Dec 6, 2026.
export const HURKL_BOOKING_URL =
  "https://atwaixmsvzehheotdymf.supabase.co/functions/v1/a1-bookings";

export function runtimeEnv(name) {
  return globalThis.Netlify?.env?.get?.(name) || "";
}

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
