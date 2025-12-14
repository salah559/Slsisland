import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { GameState, Player, Message, Mission, Challenge, Hint, Animal } from "@shared/schema";
import { WS_EVENTS } from "@shared/schema";

interface GameContextType {
  socket: WebSocket | null;
  connected: boolean;
  gameState: GameState | null;
  currentPlayer: Player | null;
  myMission: Mission | null;
  myHint: Hint | null;
  error: string | null;
  createRoom: (playerName: string, animal: Animal) => void;
  joinRoom: (roomCode: string, playerName: string, animal: Animal) => void;
  startGame: () => void;
  sendMessage: (content: string) => void;
  submitVote: (targetId: string) => void;
  submitChallengeAnswer: (answer: string) => void;
  completeMission: () => void;
  clearError: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [myMission, setMyMission] = useState<Mission | null>(null);
  const [myHint, setMyHint] = useState<Hint | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setConnected(true);
      setSocket(ws);
    };

    ws.onclose = () => {
      setConnected(false);
      setSocket(null);
    };

    ws.onerror = () => {
      setError("خطأ في الاتصال بالخادم");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleMessage(data);
      } catch (e) {
        console.error("Failed to parse message:", e);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleMessage = useCallback((data: { type: string; payload: unknown }) => {
    switch (data.type) {
      case WS_EVENTS.ROOM_CREATED:
      case WS_EVENTS.PLAYER_JOINED:
      case WS_EVENTS.GAME_STATE_UPDATE:
        setGameState(data.payload as GameState);
        break;
      case WS_EVENTS.MISSION_ASSIGNED:
        setMyMission(data.payload as Mission);
        break;
      case WS_EVENTS.HINT_RECEIVED:
        setMyHint(data.payload as Hint);
        break;
      case WS_EVENTS.ERROR:
        setError((data.payload as { message: string }).message);
        break;
    }
  }, []);

  const send = useCallback((type: string, payload: unknown) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type, payload }));
    }
  }, [socket]);

  const createRoom = useCallback((playerName: string, animal: Animal) => {
    send(WS_EVENTS.CREATE_ROOM, { playerName, animal });
    setCurrentPlayer({ id: "", name: playerName, animal, isAlive: true, hasVoted: false, votedFor: null });
  }, [send]);

  const joinRoom = useCallback((roomCode: string, playerName: string, animal: Animal) => {
    send(WS_EVENTS.JOIN_ROOM, { roomCode, playerName, animal });
    setCurrentPlayer({ id: "", name: playerName, animal, isAlive: true, hasVoted: false, votedFor: null });
  }, [send]);

  const startGame = useCallback(() => {
    send(WS_EVENTS.START_GAME, {});
  }, [send]);

  const sendMessage = useCallback((content: string) => {
    send(WS_EVENTS.SEND_MESSAGE, { content });
  }, [send]);

  const submitVote = useCallback((targetId: string) => {
    send(WS_EVENTS.SUBMIT_VOTE, { targetId });
  }, [send]);

  const submitChallengeAnswer = useCallback((answer: string) => {
    send(WS_EVENTS.SUBMIT_CHALLENGE_ANSWER, { answer });
  }, [send]);

  const completeMission = useCallback(() => {
    send(WS_EVENTS.COMPLETE_MISSION, {});
  }, [send]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Update current player from game state
  useEffect(() => {
    if (gameState && currentPlayer) {
      const updated = gameState.players.find(p => p.name === currentPlayer.name);
      if (updated) {
        setCurrentPlayer(updated);
      }
    }
  }, [gameState, currentPlayer?.name]);

  return (
    <GameContext.Provider
      value={{
        socket,
        connected,
        gameState,
        currentPlayer,
        myMission,
        myHint,
        error,
        createRoom,
        joinRoom,
        startGame,
        sendMessage,
        submitVote,
        submitChallengeAnswer,
        completeMission,
        clearError,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
