import { toast } from "sonner";
import { HttpError } from "./errors";

type ReqInit = Omit<RequestInit, "headers"> & { headers?: HeadersInit };
export const baseURL = import.meta.env.VITE_API_BASE_URL || '';

async function rawFetch(endpoint: string, init: ReqInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");

  const res = await fetch(`${baseURL}${endpoint}`, {
    ...init,
    headers,
  });

  return res;
}

export async function http<T = unknown>(
  endpoint: string,
  init: ReqInit = {}
): Promise<T> {
  try {
    const res = await rawFetch(endpoint, init);
    const data = await res.json().catch(() => null);

    if (!res.ok) throw new HttpError(res, data);
    return data as T;
  } catch (err) {
    if (err instanceof HttpError) {
      if (err.response.status >= 500)
        toast.error("Server error. Try again later.");
      else if (err.response.status === 401)
        toast.warning("Session expired, please log in again.");
      else toast.error(err.data?.message ?? "Request failed.");
    } else {
      toast.error("Network error – check your connection.");
    }
    throw err;
  }
}

http.get = <T>(url: string) => http<T>(url);
http.post = <T>(url: string, body?: unknown) =>
  http<T>(url, { method: "POST", body: JSON.stringify(body) });
http.put = <T>(url: string, body: unknown) =>
  http<T>(url, { method: "PUT", body: JSON.stringify(body) });
http.patch = <T>(url: string, body: unknown) =>
  http<T>(url, { method: "PATCH", body: JSON.stringify(body) });
http.delete = <T>(url: string, body?: unknown) =>
  http<T>(url, { method: "DELETE", body: JSON.stringify(body) });
