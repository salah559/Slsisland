import { randomUUID } from "crypto";
import type { GameState, Player, Mission, Challenge, Hint, Message, Animal, GamePhase, HintStrength } from "@shared/schema";
import { WS_EVENTS } from "@shared/schema";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// In-memory storage for game rooms
const rooms = new Map<string, GameState>();
const playerToRoom = new Map<string, string>();
const playerConnections = new Map<string, WebSocket>();

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function createRoom(ws: WebSocket, playerName: string, animal: Animal): GameState {
  const roomCode = generateRoomCode();
  const playerId = randomUUID();
  
  const player: Player = {
    id: playerId,
    name: playerName,
    animal,
    isAlive: true,
    hasVoted: false,
    votedFor: null,
  };

  const gameState: GameState = {
    roomCode,
    players: [player],
    phase: "waiting",
    currentRound: 1,
    totalRounds: 7,
    moneyHolderId: null,
    currentMission: null,
    currentChallenge: null,
    currentHint: null,
    messages: [],
    votes: {},
    challengeWinnerId: null,
    phaseEndTime: null,
    hostId: playerId,
    winnerId: null,
  };

  rooms.set(roomCode, gameState);
  playerToRoom.set(playerId, roomCode);
  playerConnections.set(playerId, ws);
  (ws as any).playerId = playerId;

  return gameState;
}

export function joinRoom(ws: WebSocket, roomCode: string, playerName: string, animal: Animal): GameState | null {
  const room = rooms.get(roomCode);
  if (!room) return null;
  if (room.phase !== "waiting") return null;
  if (room.players.length >= 10) return null;
  if (room.players.some(p => p.name === playerName)) return null;

  const playerId = randomUUID();
  const player: Player = {
    id: playerId,
    name: playerName,
    animal,
    isAlive: true,
    hasVoted: false,
    votedFor: null,
  };

  room.players.push(player);
  room.totalRounds = room.players.length;
  playerToRoom.set(playerId, roomCode);
  playerConnections.set(playerId, ws);
  (ws as any).playerId = playerId;

  return room;
}

export function getRoom(roomCode: string): GameState | undefined {
  return rooms.get(roomCode);
}

export function getRoomByPlayerId(playerId: string): GameState | undefined {
  const roomCode = playerToRoom.get(playerId);
  if (!roomCode) return undefined;
  return rooms.get(roomCode);
}

export function broadcastToRoom(roomCode: string, type: string, payload: unknown, excludePlayerId?: string) {
  const room = rooms.get(roomCode);
  if (!room) return;

  room.players.forEach(player => {
    if (player.id !== excludePlayerId) {
      const ws = playerConnections.get(player.id);
      if (ws && (ws as any).readyState === 1) {
        ws.send(JSON.stringify({ type, payload }));
      }
    }
  });
}

export function sendToPlayer(playerId: string, type: string, payload: unknown) {
  const ws = playerConnections.get(playerId);
  if (ws && (ws as any).readyState === 1) {
    ws.send(JSON.stringify({ type, payload }));
  }
}

export async function startGame(roomCode: string): Promise<boolean> {
  const room = rooms.get(roomCode);
  if (!room || room.players.length < 5) return false;

  // Select random money holder
  const randomIndex = Math.floor(Math.random() * room.players.length);
  room.moneyHolderId = room.players[randomIndex].id;
  room.totalRounds = room.players.length;

  // Generate mission for money holder
  const mission = await generateMission();
  room.currentMission = mission;

  // Change phase to mission
  room.phase = "mission";
  room.phaseEndTime = Date.now() + 30000; // 30 seconds

  // Broadcast game start
  broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);

  // Send mission only to money holder
  sendToPlayer(room.moneyHolderId, WS_EVENTS.MISSION_ASSIGNED, mission);

  // Schedule next phase
  setTimeout(() => advancePhase(roomCode), 30000);

  return true;
}

async function generateMission(): Promise<Mission> {
  const missionTypes = ["interrupt", "defend", "lie", "silence", "agree"] as const;
  const missionType = missionTypes[Math.floor(Math.random() * missionTypes.length)];

  let description = "";
  
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "أنت مساعد في لعبة اجتماعية. أعطني مهمة سرية قصيرة ومحددة لصاحب المال. المهمة يجب أن تجعله مشكوكاً لكن ليست مباشرة جداً. أجب بجملة واحدة فقط بالعربية."
        },
        {
          role: "user",
          content: `أعطني مهمة من نوع: ${missionType === "interrupt" ? "المقاطعة" : missionType === "defend" ? "الدفاع عن لاعب" : missionType === "lie" ? "الكذب" : missionType === "silence" ? "الصمت" : "الموافقة"}`
        }
      ],
      max_completion_tokens: 100,
    });

    description = response.choices[0].message.content || getDefaultMission(missionType);
  } catch (error) {
    description = getDefaultMission(missionType);
  }

  return {
    id: randomUUID(),
    description,
    type: missionType,
    completed: false,
  };
}

function getDefaultMission(type: string): string {
  const defaults: Record<string, string> = {
    interrupt: "يجب أن تقاطع لاعبين مختلفين مرتين خلال النقاش",
    defend: "دافع عن أي لاعب يُتهم من قبل الآخرين",
    lie: "اكذب مرة واحدة بوضوح عن حيوانك المفضل",
    silence: "التزم الصمت لمدة 15 ثانية متواصلة",
    agree: "وافق على كل ما يقوله اللاعب الأول الذي يتحدث",
  };
  return defaults[type] || "نفذ مهمة سرية";
}

async function generateChallenge(): Promise<Challenge> {
  const challengeTypes = ["riddle", "choice"] as const;
  const challengeType = challengeTypes[Math.floor(Math.random() * challengeTypes.length)];

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "أنت مقدم تحديات في لعبة. أنشئ تحدي قصير وممتع. أجب بصيغة JSON فقط."
        },
        {
          role: "user",
          content: challengeType === "riddle" 
            ? 'أنشئ لغز قصير بالعربية. أجب بـ JSON: {"question": "السؤال", "correctAnswer": "الجواب"}'
            : 'أنشئ سؤال اختيار من متعدد بالعربية. أجب بـ JSON: {"question": "السؤال", "options": ["خيار1", "خيار2", "خيار3"], "correctAnswer": "الجواب الصحيح"}'
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 200,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      id: randomUUID(),
      question: result.question || getDefaultChallenge().question,
      options: result.options,
      correctAnswer: result.correctAnswer,
      timeLimit: 20,
      type: challengeType,
    };
  } catch (error) {
    return getDefaultChallenge();
  }
}

function getDefaultChallenge(): Challenge {
  const challenges = [
    { question: "ما هو الحيوان الذي لا يستطيع القفز؟", options: ["الفيل", "الكنغر", "الأرنب"], correctAnswer: "الفيل" },
    { question: "كم عدد أرجل العنكبوت؟", options: ["6", "8", "10"], correctAnswer: "8" },
    { question: "ما هي عاصمة اليابان؟", options: ["بكين", "طوكيو", "سيول"], correctAnswer: "طوكيو" },
  ];
  const challenge = challenges[Math.floor(Math.random() * challenges.length)];
  
  return {
    id: randomUUID(),
    question: challenge.question,
    options: challenge.options,
    correctAnswer: challenge.correctAnswer,
    timeLimit: 20,
    type: "choice",
  };
}

async function generateHint(room: GameState, missionCompleted: boolean): Promise<Hint> {
  const moneyHolder = room.players.find(p => p.id === room.moneyHolderId);
  if (!moneyHolder) {
    return { id: randomUUID(), content: "لا تلميحات متاحة", strength: "weak", forPlayerId: "" };
  }

  // Hint strength based on mission completion
  const strength: HintStrength = missionCompleted ? "weak" : "strong";
  
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `أنت مساعد في لعبة. أعطِ تلميح ${strength === "strong" ? "قوي ومباشر" : strength === "medium" ? "متوسط" : "ضعيف وغامض"} عن صاحب المال. اسم صاحب المال: ${moneyHolder.name}، حيوانه: ${moneyHolder.animal}. لا تذكر اسمه مباشرة. أجب بجملة واحدة فقط بالعربية.`
        },
        {
          role: "user",
          content: "أعطني تلميح عن صاحب المال"
        }
      ],
      max_completion_tokens: 100,
    });

    return {
      id: randomUUID(),
      content: response.choices[0].message.content || getDefaultHint(moneyHolder, strength),
      strength,
      forPlayerId: "",
    };
  } catch (error) {
    return {
      id: randomUUID(),
      content: getDefaultHint(moneyHolder, strength),
      strength,
      forPlayerId: "",
    };
  }
}

function getDefaultHint(player: Player, strength: HintStrength): string {
  if (strength === "strong") {
    return `صاحب المال يستخدم حيوان ${player.animal === "fox" ? "ماكر" : player.animal === "wolf" ? "مفترس" : player.animal === "owl" ? "حكيم" : player.animal === "tiger" ? "قوي" : "سريع"}`;
  } else if (strength === "medium") {
    return "صاحب المال كان هادئاً بشكل غير طبيعي";
  }
  return "راقب من يتصرف بشكل مختلف";
}

export async function advancePhase(roomCode: string) {
  const room = rooms.get(roomCode);
  if (!room) return;

  const phaseOrder: GamePhase[] = ["mission", "challenge", "discussion", "voting", "results"];
  const currentIndex = phaseOrder.indexOf(room.phase);

  if (room.phase === "waiting") {
    // Game hasn't started
    return;
  }

  if (room.phase === "results") {
    // Check win condition
    const alivePlayers = room.players.filter(p => p.isAlive);
    if (alivePlayers.length <= 2) {
      room.phase = "gameOver";
      room.winnerId = room.moneyHolderId;
      broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);
      return;
    }

    // Start new round
    room.currentRound++;
    room.phase = "mission";
    room.votes = {};
    room.players.forEach(p => {
      p.hasVoted = false;
      p.votedFor = null;
    });

    // Generate new mission
    const mission = await generateMission();
    room.currentMission = mission;
    room.phaseEndTime = Date.now() + 30000;

    broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);
    if (room.moneyHolderId) {
      sendToPlayer(room.moneyHolderId, WS_EVENTS.MISSION_ASSIGNED, mission);
    }

    setTimeout(() => advancePhase(roomCode), 30000);
    return;
  }

  // Move to next phase
  const nextIndex = (currentIndex + 1) % phaseOrder.length;
  room.phase = phaseOrder[nextIndex];

  switch (room.phase) {
    case "challenge":
      room.currentChallenge = await generateChallenge();
      room.phaseEndTime = Date.now() + 20000;
      broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);
      setTimeout(() => advancePhase(roomCode), 20000);
      break;

    case "discussion":
      // Generate hint for challenge winner
      const missionCompleted = room.currentMission?.completed || false;
      const hint = await generateHint(room, missionCompleted);
      room.currentHint = hint;
      room.phaseEndTime = Date.now() + 90000; // 90 seconds for discussion
      broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);
      
      // Send hint to challenge winner or random player
      const hintRecipient = room.challengeWinnerId || room.players.filter(p => p.isAlive && p.id !== room.moneyHolderId)[0]?.id;
      if (hintRecipient) {
        sendToPlayer(hintRecipient, WS_EVENTS.HINT_RECEIVED, hint);
      }
      
      setTimeout(() => advancePhase(roomCode), 90000);
      break;

    case "voting":
      room.phaseEndTime = Date.now() + 60000;
      broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);
      setTimeout(() => processVotes(roomCode), 60000);
      break;

    default:
      broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);
  }
}

export function submitVote(playerId: string, targetId: string) {
  const room = getRoomByPlayerId(playerId);
  if (!room || room.phase !== "voting") return;

  const player = room.players.find(p => p.id === playerId);
  if (!player || !player.isAlive || player.hasVoted) return;

  const target = room.players.find(p => p.id === targetId);
  if (!target || !target.isAlive) return;

  room.votes[playerId] = targetId;
  player.hasVoted = true;
  player.votedFor = targetId;

  broadcastToRoom(room.roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);

  // Check if all alive players have voted
  const alivePlayers = room.players.filter(p => p.isAlive);
  const allVoted = alivePlayers.every(p => p.hasVoted);
  if (allVoted) {
    processVotes(room.roomCode);
  }
}

function processVotes(roomCode: string) {
  const room = rooms.get(roomCode);
  if (!room || room.phase !== "voting") return;

  // Count votes
  const voteCounts: Record<string, number> = {};
  Object.values(room.votes).forEach(targetId => {
    voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
  });

  // Find player with most votes
  let maxVotes = 0;
  let eliminatedId: string | null = null;
  Object.entries(voteCounts).forEach(([playerId, count]) => {
    if (count > maxVotes) {
      maxVotes = count;
      eliminatedId = playerId;
    }
  });

  if (eliminatedId) {
    const eliminated = room.players.find(p => p.id === eliminatedId);
    if (eliminated) {
      eliminated.isAlive = false;

      const wasMoneyHolder = eliminatedId === room.moneyHolderId;
      let newMoneyHolderId: string | null = null;

      if (wasMoneyHolder) {
        // Transfer money to random alive player
        const alivePlayers = room.players.filter(p => p.isAlive);
        if (alivePlayers.length > 0) {
          const randomPlayer = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
          room.moneyHolderId = randomPlayer.id;
          newMoneyHolderId = randomPlayer.id;
        }
      }

      // Broadcast elimination
      broadcastToRoom(roomCode, WS_EVENTS.PLAYER_ELIMINATED, {
        playerId: eliminatedId,
        wasMoneyHolder,
        newMoneyHolderId,
      });
    }
  }

  // Move to results phase
  room.phase = "results";
  room.phaseEndTime = Date.now() + 10000;
  broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);

  setTimeout(() => advancePhase(roomCode), 10000);
}

export function submitChallengeAnswer(playerId: string, answer: string) {
  const room = getRoomByPlayerId(playerId);
  if (!room || room.phase !== "challenge" || !room.currentChallenge) return;

  // Check if answer is correct
  if (answer.toLowerCase().trim() === room.currentChallenge.correctAnswer?.toLowerCase().trim()) {
    room.challengeWinnerId = playerId;
  }
}

export function completeMission(playerId: string) {
  const room = getRoomByPlayerId(playerId);
  if (!room || room.moneyHolderId !== playerId || !room.currentMission) return;

  room.currentMission.completed = true;
}

export function sendMessage(playerId: string, content: string) {
  const room = getRoomByPlayerId(playerId);
  if (!room) return;

  const player = room.players.find(p => p.id === playerId);
  if (!player || !player.isAlive) return;

  const message: Message = {
    id: randomUUID(),
    playerId,
    playerName: player.name,
    playerAnimal: player.animal,
    content,
    timestamp: Date.now(),
    isSystem: false,
  };

  room.messages.push(message);
  broadcastToRoom(room.roomCode, WS_EVENTS.NEW_MESSAGE, message);
}

export function handlePlayerDisconnect(playerId: string) {
  const roomCode = playerToRoom.get(playerId);
  if (!roomCode) return;

  const room = rooms.get(roomCode);
  if (!room) return;

  const playerIndex = room.players.findIndex(p => p.id === playerId);
  if (playerIndex !== -1) {
    if (room.phase === "waiting") {
      // Remove player from lobby
      room.players.splice(playerIndex, 1);
    } else {
      // Mark player as eliminated during game
      room.players[playerIndex].isAlive = false;
    }

    broadcastToRoom(roomCode, WS_EVENTS.PLAYER_LEFT, { playerId });
    broadcastToRoom(roomCode, WS_EVENTS.GAME_STATE_UPDATE, room);
  }

  playerToRoom.delete(playerId);
  playerConnections.delete(playerId);

  // Clean up empty rooms
  if (room.players.length === 0) {
    rooms.delete(roomCode);
  }
}
