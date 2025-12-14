import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import type { GameState, Player, Mission, Hint, Animal, Message } from "@shared/schema";
import { WS_EVENTS, ANIMAL_EMOJIS } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { PlayerCard } from "@/components/game/PlayerCard";
import { ChatPanel } from "@/components/game/ChatPanel";
import { ChallengeCard } from "@/components/game/ChallengeCard";
import { VotingPanel } from "@/components/game/VotingPanel";
import { MissionModal } from "@/components/game/MissionModal";
import { HintCard } from "@/components/game/HintCard";
import { ResultsPanel } from "@/components/game/ResultsPanel";
import { GameOverScreen } from "@/components/game/GameOverScreen";
import { PhaseHeader } from "@/components/game/PhaseHeader";
import { Copy, Play, Users, Palmtree, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Game() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [myMission, setMyMission] = useState<Mission | null>(null);
  const [myHint, setMyHint] = useState<Hint | null>(null);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [eliminatedPlayerId, setEliminatedPlayerId] = useState<string | null>(null);
  const [wasMoneyHolder, setWasMoneyHolder] = useState(false);
  const [newMoneyHolderId, setNewMoneyHolderId] = useState<string | null>(null);

  // Get player info from session storage
  const playerName = sessionStorage.getItem("playerName") || "";
  const playerAnimal = (sessionStorage.getItem("playerAnimal") || "fox") as Animal;
  const isHost = sessionStorage.getItem("isHost") === "true";
  const joinRoomCode = sessionStorage.getItem("roomCode") || "";

  // Connect to WebSocket
  useEffect(() => {
    if (!playerName) {
      navigate("/");
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setConnected(true);
      setSocket(ws);

      // Send create or join room message
      if (isHost) {
        ws.send(JSON.stringify({
          type: WS_EVENTS.CREATE_ROOM,
          payload: { playerName, animal: playerAnimal }
        }));
      } else if (joinRoomCode) {
        ws.send(JSON.stringify({
          type: WS_EVENTS.JOIN_ROOM,
          payload: { roomCode: joinRoomCode, playerName, animal: playerAnimal }
        }));
      }
    };

    ws.onclose = () => {
      setConnected(false);
      setSocket(null);
    };

    ws.onerror = () => {
      toast({ title: "خطأ في الاتصال", variant: "destructive" });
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
  }, [playerName, playerAnimal, isHost, joinRoomCode, navigate, toast]);

  const handleMessage = useCallback((data: { type: string; payload: unknown }) => {
    switch (data.type) {
      case WS_EVENTS.ROOM_CREATED:
      case WS_EVENTS.PLAYER_JOINED:
      case WS_EVENTS.GAME_STATE_UPDATE:
        setGameState(data.payload as GameState);
        break;

      case WS_EVENTS.MISSION_ASSIGNED:
        setMyMission(data.payload as Mission);
        setShowMissionModal(true);
        break;

      case WS_EVENTS.HINT_RECEIVED:
        setMyHint(data.payload as Hint);
        toast({ title: "حصلت على تلميح جديد!" });
        break;

      case WS_EVENTS.PLAYER_ELIMINATED:
        const elimData = data.payload as { playerId: string; wasMoneyHolder: boolean; newMoneyHolderId?: string };
        setEliminatedPlayerId(elimData.playerId);
        setWasMoneyHolder(elimData.wasMoneyHolder);
        setNewMoneyHolderId(elimData.newMoneyHolderId || null);
        break;

      case WS_EVENTS.ERROR:
        const errorData = data.payload as { message: string };
        toast({ title: errorData.message, variant: "destructive" });
        break;
    }
  }, [toast]);

  // Update current player from game state
  useEffect(() => {
    if (gameState) {
      const player = gameState.players.find(p => p.name === playerName);
      if (player) {
        setCurrentPlayer(player);
      }
    }
  }, [gameState, playerName]);

  const send = useCallback((type: string, payload: unknown) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type, payload }));
    }
  }, [socket]);

  const handleStartGame = () => {
    send(WS_EVENTS.START_GAME, {});
  };

  const handleSendMessage = (content: string) => {
    send(WS_EVENTS.SEND_MESSAGE, { content });
  };

  const handleSubmitVote = (targetId: string) => {
    send(WS_EVENTS.SUBMIT_VOTE, { targetId });
  };

  const handleSubmitChallengeAnswer = (answer: string) => {
    send(WS_EVENTS.SUBMIT_CHALLENGE_ANSWER, { answer });
  };

  const handleCompleteMission = () => {
    send(WS_EVENTS.COMPLETE_MISSION, {});
    setShowMissionModal(false);
  };

  const copyRoomCode = () => {
    if (gameState?.roomCode) {
      navigator.clipboard.writeText(gameState.roomCode);
      toast({ title: "تم نسخ رمز الغرفة" });
    }
  };

  const handlePlayAgain = () => {
    sessionStorage.removeItem("roomCode");
    sessionStorage.setItem("isHost", "true");
    window.location.reload();
  };

  const handleGoHome = () => {
    sessionStorage.clear();
    navigate("/");
  };

  // Loading state
  if (!connected || !gameState) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Palmtree className="w-8 h-8 text-primary" />
          </div>
          <p className="text-muted-foreground">جارٍ الاتصال...</p>
        </div>
      </div>
    );
  }

  const isMoneyHolder = gameState.moneyHolderId === currentPlayer?.id;
  const alivePlayers = gameState.players.filter(p => p.isAlive);
  const winner = gameState.winnerId ? gameState.players.find(p => p.id === gameState.winnerId) : null;

  // Game Over Screen
  if (gameState.phase === "gameOver" && winner) {
    return (
      <GameOverScreen
        winner={winner}
        players={gameState.players}
        isCurrentPlayerWinner={winner.id === currentPlayer?.id}
        onPlayAgain={handlePlayAgain}
        onGoHome={handleGoHome}
      />
    );
  }

  // Waiting/Lobby Phase
  if (gameState.phase === "waiting") {
    const canStart = gameState.players.length >= 5;
    const isGameHost = gameState.hostId === currentPlayer?.id;

    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-chart-1/5 p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palmtree className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold">SLS Island</h1>
            </div>
            <Badge variant={connected ? "default" : "destructive"} className="gap-1">
              {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {connected ? "متصل" : "غير متصل"}
            </Badge>
          </div>

          {/* Room Code Card */}
          <Card>
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-lg">رمز الغرفة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-3">
                <span
                  className="text-4xl font-mono font-bold tracking-widest text-primary"
                  dir="ltr"
                  data-testid="text-room-code"
                >
                  {gameState.roomCode}
                </span>
                <Button
                  data-testid="button-copy-room-code"
                  size="icon"
                  variant="outline"
                  onClick={copyRoomCode}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-center text-sm text-muted-foreground mt-2">
                شارك هذا الرمز مع أصدقائك
              </p>
            </CardContent>
          </Card>

          {/* Players List */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5" />
                اللاعبون ({gameState.players.length}/10)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2">
                {gameState.players.map((player) => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    isCurrentPlayer={player.id === currentPlayer?.id}
                    compact
                  />
                ))}
              </div>

              {gameState.players.length < 5 && (
                <div className="mt-4 p-3 bg-accent/50 rounded-md text-center">
                  <p className="text-sm text-muted-foreground">
                    يلزم {5 - gameState.players.length} لاعبين إضافيين على الأقل
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Start Game Button */}
          {isGameHost && (
            <Button
              data-testid="button-start-game"
              className="w-full"
              size="lg"
              onClick={handleStartGame}
              disabled={!canStart}
            >
              <Play className="w-5 h-5 ml-2" />
              {canStart ? "بدء اللعبة" : `انتظر ${5 - gameState.players.length} لاعبين`}
            </Button>
          )}

          {!isGameHost && (
            <div className="text-center text-muted-foreground">
              في انتظار المضيف لبدء اللعبة...
            </div>
          )}
        </div>
      </div>
    );
  }

  // Active Game Phase
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Phase Header */}
      <PhaseHeader
        phase={gameState.phase}
        currentRound={gameState.currentRound}
        totalRounds={gameState.totalRounds}
        phaseEndTime={gameState.phaseEndTime}
      />

      {/* Main Game Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Players Panel (Left) */}
        <div className="w-full lg:w-64 p-4 border-b lg:border-b-0 lg:border-l bg-card">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" />
            اللاعبون ({alivePlayers.length})
          </h3>
          <div className="space-y-2 max-h-48 lg:max-h-none overflow-y-auto">
            {gameState.players.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                isCurrentPlayer={player.id === currentPlayer?.id}
                isMoneyHolder={isMoneyHolder && player.id === currentPlayer?.id}
                showMoneyIndicator={isMoneyHolder && player.id === currentPlayer?.id}
                compact
              />
            ))}
          </div>

          {/* Money Holder Indicator */}
          {isMoneyHolder && (
            <div className="mt-4 p-3 bg-chart-2/20 rounded-md text-center">
              <span className="text-lg">💰</span>
              <p className="text-sm font-medium text-chart-2">أنت تملك المال!</p>
            </div>
          )}
        </div>

        {/* Main Game Area (Center) */}
        <div className="flex-1 p-4 overflow-y-auto">
          {/* Mission Phase */}
          {gameState.phase === "mission" && (
            <div className="flex items-center justify-center h-full">
              {isMoneyHolder ? (
                <Card className="max-w-md w-full text-center">
                  <CardContent className="py-8">
                    <div className="text-4xl mb-4">🎯</div>
                    <h2 className="text-xl font-bold mb-2">لديك مهمة سرية!</h2>
                    <p className="text-muted-foreground mb-4">
                      اضغط لرؤية مهمتك
                    </p>
                    <Button
                      data-testid="button-view-mission"
                      onClick={() => setShowMissionModal(true)}
                    >
                      عرض المهمة
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card className="max-w-md w-full text-center">
                  <CardContent className="py-8">
                    <div className="text-4xl mb-4">⏳</div>
                    <h2 className="text-xl font-bold mb-2">انتظر...</h2>
                    <p className="text-muted-foreground">
                      صاحب المال يستلم مهمته السرية
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Challenge Phase */}
          {gameState.phase === "challenge" && gameState.currentChallenge && (
            <div className="flex items-center justify-center h-full">
              <ChallengeCard
                challenge={gameState.currentChallenge}
                onSubmitAnswer={handleSubmitChallengeAnswer}
                phaseEndTime={gameState.phaseEndTime}
                hasSubmitted={false}
              />
            </div>
          )}

          {/* Discussion Phase */}
          {gameState.phase === "discussion" && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <h2 className="text-xl font-bold mb-2">وقت النقاش!</h2>
                <p className="text-muted-foreground">
                  حلل سلوك اللاعبين واكتشف من يملك المال
                </p>
              </div>

              {/* Show hint if available */}
              {myHint && (
                <div className="max-w-lg mx-auto">
                  <HintCard hint={myHint} />
                </div>
              )}
            </div>
          )}

          {/* Voting Phase */}
          {gameState.phase === "voting" && currentPlayer && (
            <div className="flex items-center justify-center h-full">
              <VotingPanel
                players={gameState.players}
                currentPlayerId={currentPlayer.id}
                onVote={handleSubmitVote}
                phaseEndTime={gameState.phaseEndTime}
                hasVoted={currentPlayer.hasVoted}
                votedFor={currentPlayer.votedFor}
              />
            </div>
          )}

          {/* Results Phase */}
          {gameState.phase === "results" && (
            <div className="flex items-center justify-center h-full">
              <ResultsPanel
                players={gameState.players}
                votes={gameState.votes}
                eliminatedPlayerId={eliminatedPlayerId}
                wasMoneyHolder={wasMoneyHolder}
                newMoneyHolderId={newMoneyHolderId}
              />
            </div>
          )}
        </div>

        {/* Chat Panel (Right) */}
        <div className="w-full lg:w-80 h-64 lg:h-auto border-t lg:border-t-0 lg:border-r">
          <ChatPanel
            messages={gameState.messages}
            currentPlayerId={currentPlayer?.id || ""}
            onSendMessage={handleSendMessage}
            disabled={gameState.phase === "voting" || !currentPlayer?.isAlive}
          />
        </div>
      </div>

      {/* Mission Modal */}
      <MissionModal
        mission={myMission}
        isOpen={showMissionModal}
        onClose={() => setShowMissionModal(false)}
        onComplete={handleCompleteMission}
      />
    </div>
  );
}
