
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_URL = process.env.API_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function requestApi<T>(
  path: string,
  options: RequestInit | undefined,
  redirectOnUnauthorized: boolean
): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    if (redirectOnUnauthorized) {
      redirect("/login");
    }

    throw new ApiError("Authentication required", 401);
  }

  const headers = new Headers(options?.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (redirectOnUnauthorized) {
      redirect("/login");
    }

    throw new ApiError("Authentication required", 401);
  }

  if (!response.ok) {
    let detail = `API request failed: ${response.status}`;

    try {
      const errorData = await response.json();

      if (typeof errorData.detail === "string") {
        detail = errorData.detail;
      }
    } catch {
      // Keep the default error message.
    }

    throw new ApiError(detail, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// For Server Components: redirect to login on authentication failure.
export function serverApiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  return requestApi<T>(path, options, true);
}

// For Route Handlers: throw an HTTP error instead of redirecting.
export function routeApiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  return requestApi<T>(path, options, false);
}
