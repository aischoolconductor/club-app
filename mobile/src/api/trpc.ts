import { createTRPCClient, httpBatchLink } from "@trpc/client";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "http://localhost:3001";

// Use a loose proxy type so all .events.list.query(), .events.getBySlug.query(), etc. work
const client = createTRPCClient<any>({
  links: [
    httpBatchLink({
      url: `${API_BASE}/trpc`,
      async headers() {
        const token = await AsyncStorage.getItem("auth_token");
        return token ? { Authorization: `Bearer ${token}` } : {};
      },
    }),
  ],
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const trpc: any = client;
