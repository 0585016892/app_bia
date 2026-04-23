import { io } from "socket.io-client";

export const socket = io("http://localhost:13001", {
  transports: ["websocket"],
});