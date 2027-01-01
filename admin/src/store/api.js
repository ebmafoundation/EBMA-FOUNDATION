const origin = import.meta.env?.VITE_API_URL?.trim().replace(/\/+$/, "") || "";
const adminUrl = `${origin}/api/v1/admin`;

export async function request(path, { method = "GET", body } = {}) {
  const json = body && !(body instanceof FormData);
  let response;
  try {
    response = await fetch(adminUrl + path, {
      method,
      credentials: "include",
      cache: "no-store",
      headers: json ? { "Content-Type": "application/json" } : undefined,
      body: json ? JSON.stringify(body) : body,
      signal: AbortSignal.timeout(body instanceof FormData ? 90000 : 20000),
    });
  } catch (error) {
    throw new Error(error.name === "TimeoutError"
      ? "The request timed out. Refresh before retrying."
      : "Could not reach the server. Check your connection and try again.", { cause: error });
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    const message = response.status >= 500 ? "The server could not complete this request. Please try again."
      : result?.message || "Unexpected response from the server.";
    throw Object.assign(new Error(message), { status: response.status });
  }
  return result.data;
}
