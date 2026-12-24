export const API = process.env.NEXT_PUBLIC_API_URL || "https://techlab-beige.vercel.app";

export async function api(path, { method = "GET", body } = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("tl_token") : null;
  const r = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || "Something went wrong. Please try again."), { status: r.status });
  return d;
}
