import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { WS_EVENTS } from "@shared/schema";
import {
  createRoom,
  joinRoom,
  startGame,
  sendMessage,
  submitVote,
  submitChallengeAnswer,
  completeMission,
  handlePlayerDisconnect,
  getRoomByPlayerId,
  broadcastToRoom,
} from "./gameLogic";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // WebSocket server for real-time game communication
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws: WebSocket) => {
    console.log("New WebSocket connection");

    ws.on("message", async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        const { type, payload } = message;

        switch (type) {
          case WS_EVENTS.CREATE_ROOM: {
            const { playerName, animal } = payload;
            const gameState = createRoom(ws as any, playerName, animal);
            ws.send(JSON.stringify({ type: WS_EVENTS.ROOM_CREATED, payload: gameState }));
            break;
          }

          case WS_EVENTS.JOIN_ROOM: {
            const { roomCode, playerName, animal } = payload;
            const gameState = joinRoom(ws as any, roomCode, playerName, animal);
            if (gameState) {
              ws.send(JSON.stringify({ type: WS_EVENTS.PLAYER_JOINED, payload: gameState }));
              broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, gameState, (ws as any).playerId);
            } else {
              ws.send(JSON.stringify({ 
                type: WS_EVENTS.ERROR, 
                payload: { message: "لا يمكن الانضمام للغرفة. تأكد من الرمز أو أن اللعبة لم تبدأ بعد." } 
              }));
            }
            break;
          }

          case WS_EVENTS.START_GAME: {
            const playerId = (ws as any).playerId;
            const room = getRoomByPlayerId(playerId);
            if (room && room.hostId === playerId) {
              const success = await startGame(room.roomCode);
              if (!success) {
                ws.send(JSON.stringify({ 
                  type: WS_EVENTS.ERROR, 
                  payload: { message: "يجب أن يكون هناك 5 لاعبين على الأقل" } 
                }));
              }
            }
            break;
          }

          case WS_EVENTS.SEND_MESSAGE: {
            const playerId = (ws as any).playerId;
            const { content } = payload;
            sendMessage(playerId, content);
            break;
          }

          case WS_EVENTS.SUBMIT_VOTE: {
            const playerId = (ws as any).playerId;
            const { targetId } = payload;
            submitVote(playerId, targetId);
            break;
          }

          case WS_EVENTS.SUBMIT_CHALLENGE_ANSWER: {
            const playerId = (ws as any).playerId;
            const { answer } = payload;
            submitChallengeAnswer(playerId, answer);
            break;
          }

          case WS_EVENTS.COMPLETE_MISSION: {
            const playerId = (ws as any).playerId;
            completeMission(playerId);
            break;
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
        ws.send(JSON.stringify({ 
          type: WS_EVENTS.ERROR, 
          payload: { message: "حدث خطأ في معالجة الطلب" } 
        }));
      }
    });

    ws.on("close", () => {
      const playerId = (ws as any).playerId;
      if (playerId) {
        handlePlayerDisconnect(playerId);
      }
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  return httpServer;
}
