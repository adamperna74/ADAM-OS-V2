const API = "http://localhost:8000";

export function getToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("adam_token") || "";
}

export function setToken(token: string) {
  localStorage.setItem("adam_token", token);
}

export function clearToken() {
  localStorage.removeItem("adam_token");
  localStorage.removeItem("adam_user");
}

export function getUser(): any {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem("adam_user") || "null"); }
  catch { return null; }
}

export function setUser(user: any) {
  localStorage.setItem("adam_user", JSON.stringify(user));
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

export async function streamChat(message: string, onChunk: (text: string) => void) {
  const token = getToken();
  const res = await fetch(
    `${API}/api/ai/stream?message=${encodeURIComponent(message)}`,
    { headers: { Authorization: `Bearer ${token}`, Accept: "text/event-stream" } }
  );
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value);
    for (const line of text.split("\n")) {
      if (line.startsWith("data: ") && line !== "data: [DONE]") {
        try { onChunk(JSON.parse(line.slice(6)).text || ""); } catch {}
      }
    }
  }
}
