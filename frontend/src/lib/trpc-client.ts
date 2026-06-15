import { createTRPCClient, httpBatchLink } from "@trpc/client";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

// The proper AppRouter type is defined in app-router.ts.
// Until the backend package is unified with the frontend, the client
// is typed as any to avoid tRPC internal type constraint issues.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const trpc: any = createTRPCClient({
  links: [
    httpBatchLink({
      url: `${API_BASE}/trpc`,
      headers() {
        const token = getAuthToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
      },
    }),
  ],
});
