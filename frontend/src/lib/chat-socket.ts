const API_WS = import.meta.env.VITE_API_WS ?? "ws://localhost:3001";

export function createChatSocket(token: string): WebSocket {
  return new WebSocket(`${API_WS}/ws/chat?token=${encodeURIComponent(token)}`);
}
