import { createTRPCClient, httpBatchLink } from "@trpc/client";

const API_BASE = "http://localhost:3001";

// Use a loose proxy type so all .events.list.query(), .events.getBySlug.query(), etc. work
const client = createTRPCClient<any>({
  links: [httpBatchLink({ url: `${API_BASE}/trpc` })],
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const trpc: any = client;
