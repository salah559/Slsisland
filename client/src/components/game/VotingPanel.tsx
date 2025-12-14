import { useState, useEffect } from "react";
import type { Player } from "@shared/schema";
import { PlayerCard } from "./PlayerCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Vote, Clock, AlertTriangle } from "lucide-react";

interface VotingPanelProps {
  players: Player[];
  currentPlayerId: string;
  onVote: (targetId: string) => void;
  phaseEndTime: number | null;
  hasVoted: boolean;
  votedFor: string | null;
}

export function VotingPanel({
  players,
  currentPlayerId,
  onVote,
  phaseEndTime,
  hasVoted,
  votedFor,
}: VotingPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isConfirming, setIsConfirming] = useState(false);

  const eligiblePlayers = players.filter(
    (p) => p.isAlive && p.id !== currentPlayerId
  );

  useEffect(() => {
    if (!phaseEndTime) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((phaseEndTime - Date.now()) / 1000));
      setTimeLeft(remaining);
    }, 100);

    return () => clearInterval(interval);
  }, [phaseEndTime]);

  const handleConfirmVote = () => {
    if (selectedId && !hasVoted) {
      setIsConfirming(true);
      onVote(selectedId);
    }
  };

  const progress = (timeLeft / 60) * 100;
  const isUrgent = timeLeft <= 10;

  if (hasVoted) {
    const votedPlayer = players.find((p) => p.id === votedFor);
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardContent className="py-8 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Vote className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-2">تم التصويت</h3>
          {votedPlayer && (
            <p className="text-muted-foreground">
              صوّتت ضد: <span className="font-semibold text-foreground">{votedPlayer.name}</span>
            </p>
          )}
          <p className="text-sm text-muted-foreground mt-4">
            في انتظار باقي اللاعبين...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="text-center pb-2">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Vote className="w-5 h-5 text-destructive" />
          <CardTitle className="text-lg">التصويت</CardTitle>
        </div>

        <p className="text-sm text-muted-foreground mb-2">
          اختر اللاعب الذي تعتقد أنه يملك المال
        </p>

        <div className="flex items-center justify-center gap-2 text-sm">
          <Clock className={`w-4 h-4 ${isUrgent ? "text-destructive animate-pulse" : "text-muted-foreground"}`} />
          <span className={`font-bold ${isUrgent ? "text-destructive" : ""}`}>
            {timeLeft} ثانية
          </span>
        </div>
        <Progress
          value={progress}
          className={`h-2 mt-2 ${isUrgent ? "[&>div]:bg-destructive" : ""}`}
        />
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="grid gap-2">
          {eligiblePlayers.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              isSelected={selectedId === player.id}
              onClick={() => setSelectedId(player.id)}
              compact
            />
          ))}
        </div>

        {eligiblePlayers.length === 0 && (
          <div className="text-center py-4 text-muted-foreground">
            لا يوجد لاعبين للتصويت عليهم
          </div>
        )}

        {selectedId && (
          <div className="pt-2">
            <div className="flex items-center gap-2 text-sm text-chart-2 mb-3">
              <AlertTriangle className="w-4 h-4" />
              <span>لا يمكن التراجع بعد التصويت</span>
            </div>
            <Button
              data-testid="button-confirm-vote"
              variant="destructive"
              className="w-full"
              onClick={handleConfirmVote}
              disabled={isConfirming}
            >
              {isConfirming ? "جارٍ التصويت..." : "تأكيد التصويت"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
