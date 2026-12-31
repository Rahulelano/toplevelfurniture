// Talks to the server. Errors carry a message that can be shown to the visitor.
export async function api(path, { method = "GET", body, file } = {}) {
  let res, data = null;
  try {
    res = await fetch(`/api${path}`, {
      method: file ? "POST" : method,
      headers: file ? { "Content-Type": file.type } : body ? { "Content-Type": "application/json" } : {},
      body: file || (body && JSON.stringify(body)),
    });
    data = await res.json();
  } catch { /* offline, or no server behind the site */ }
  if (!res?.ok || data === null) throw Object.assign(new Error(data?.error || "Could not reach the server. Please try again."), { status: res?.status });
  return data;
}
