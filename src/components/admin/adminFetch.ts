/** JSON request to an /api/admin route. Throws an Error with the server's message on failure. */
export async function adminFetch<T = { message?: string }>(
  url: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  body: Record<string, unknown> = {}
): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & { message?: string };
  if (response.status === 401) {
    window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
    throw new Error('Your session ended. Please sign in again.');
  }
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
