import { z } from "zod";

// Animal types for players
export const ANIMALS = ["fox", "wolf", "owl", "tiger", "falcon"] as const;
export type Animal = typeof ANIMALS[number];

export const ANIMAL_EMOJIS: Record<Animal, string> = {
  fox: "🦊",
  wolf: "🐺",
  owl: "🦉",
  tiger: "🐯",
  falcon: "🦅",
};

export const ANIMAL_NAMES_AR: Record<Animal, string> = {
  fox: "ثعلب",
  wolf: "ذئب",
  owl: "بومة",
  tiger: "نمر",
  falcon: "صقر",
};

// Game phases
export const GAME_PHASES = [
  "waiting",
  "mission",
  "challenge",
  "discussion",
  "voting",
  "results",
  "gameOver",
] as const;
export type GamePhase = typeof GAME_PHASES[number];

// Player schema
export const playerSchema = z.object({
  id: z.string(),
  name: z.string().min(2).max(20),
  animal: z.enum(ANIMALS),
  isAlive: z.boolean().default(true),
  hasVoted: z.boolean().default(false),
  votedFor: z.string().nullable().default(null),
});

export type Player = z.infer<typeof playerSchema>;

// Mission schema (secret task for money holder)
export const missionSchema = z.object({
  id: z.string(),
  description: z.string(),
  type: z.enum(["interrupt", "defend", "lie", "silence", "agree"]),
  completed: z.boolean().default(false),
});

export type Mission = z.infer<typeof missionSchema>;

// Challenge schema
export const challengeSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().optional(),
  timeLimit: z.number().default(20),
  type: z.enum(["riddle", "quote", "choice"]),
});

export type Challenge = z.infer<typeof challengeSchema>;

// Hint strength levels
export const HINT_STRENGTHS = ["weak", "medium", "strong"] as const;
export type HintStrength = typeof HINT_STRENGTHS[number];

// Hint schema
export const hintSchema = z.object({
  id: z.string(),
  content: z.string(),
  strength: z.enum(HINT_STRENGTHS),
  forPlayerId: z.string(),
});

export type Hint = z.infer<typeof hintSchema>;

// Chat message schema
export const messageSchema = z.object({
  id: z.string(),
  playerId: z.string(),
  playerName: z.string(),
  playerAnimal: z.enum(ANIMALS),
  content: z.string(),
  timestamp: z.number(),
  isSystem: z.boolean().default(false),
});

export type Message = z.infer<typeof messageSchema>;

// Vote result
export const voteResultSchema = z.object({
  playerId: z.string(),
  votes: z.number(),
});

export type VoteResult = z.infer<typeof voteResultSchema>;

// Room/Game state
export const gameStateSchema = z.object({
  roomCode: z.string(),
  players: z.array(playerSchema),
  phase: z.enum(GAME_PHASES),
  currentRound: z.number().default(1),
  totalRounds: z.number(),
  moneyHolderId: z.string().nullable(),
  currentMission: missionSchema.nullable(),
  currentChallenge: challengeSchema.nullable(),
  currentHint: hintSchema.nullable(),
  messages: z.array(messageSchema),
  votes: z.record(z.string(), z.string()),
  challengeWinnerId: z.string().nullable(),
  phaseEndTime: z.number().nullable(),
  hostId: z.string(),
  winnerId: z.string().nullable(),
});

export type GameState = z.infer<typeof gameStateSchema>;

// Join room request
export const joinRoomSchema = z.object({
  roomCode: z.string().length(6),
  playerName: z.string().min(2).max(20),
  animal: z.enum(ANIMALS),
});

export type JoinRoomRequest = z.infer<typeof joinRoomSchema>;

// Create room request
export const createRoomSchema = z.object({
  playerName: z.string().min(2).max(20),
  animal: z.enum(ANIMALS),
});

export type CreateRoomRequest = z.infer<typeof createRoomSchema>;

// WebSocket message types
export const WS_EVENTS = {
  // Client to server
  CREATE_ROOM: "create_room",
  JOIN_ROOM: "join_room",
  START_GAME: "start_game",
  SEND_MESSAGE: "send_message",
  SUBMIT_VOTE: "submit_vote",
  SUBMIT_CHALLENGE_ANSWER: "submit_challenge_answer",
  COMPLETE_MISSION: "complete_mission",
  
  // Server to client
  ROOM_CREATED: "room_created",
  PLAYER_JOINED: "player_joined",
  PLAYER_LEFT: "player_left",
  GAME_STATE_UPDATE: "game_state_update",
  NEW_MESSAGE: "new_message",
  PHASE_CHANGE: "phase_change",
  MISSION_ASSIGNED: "mission_assigned",
  CHALLENGE_START: "challenge_start",
  HINT_RECEIVED: "hint_received",
  VOTE_RESULTS: "vote_results",
  PLAYER_ELIMINATED: "player_eliminated",
  MONEY_TRANSFERRED: "money_transferred",
  GAME_OVER: "game_over",
  ERROR: "error",
} as const;

// Legacy user types for compatibility
export const users = {
  id: "",
  username: "",
  password: "",
};

export type InsertUser = { username: string; password: string };
export type User = { id: string; username: string; password: string };
