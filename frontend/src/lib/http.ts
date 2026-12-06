/*
one small fetch wrapper that all api/ files will use.
It sends the login cookie and turns backend errors into a normal 
JavaScript error with a message.
*/ 
/*
It does three things:
It adds VITE_API_URL and sends the login cookie (credentials: "include", same as auth-client.ts).
It sends and reads JSON.
When the backend answers with an error, it throws an ApiError carrying the message and details from our errorHandler.
*/

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Thrown when the backend answers with an error (400, 403, 404, 409, 500...)
export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type Options = { method?: string; body?: unknown };

// Usage: http<Room[]>("/api/manager/rooms")
//        http<Room>("/api/manager/rooms", { method: "POST", body: { ... } })
export async function http<T>(path: string, options: Options = {}): Promise<T> {
  const hasBody = options.body !== undefined;

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    credentials: "include",
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error ?? "Request failed",
      data?.details
    );
  }

  return data as T;
}