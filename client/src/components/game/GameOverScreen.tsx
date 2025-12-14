import { useEffect, useState } from "react";
import type { Player } from "@shared/schema";
import { ANIMAL_EMOJIS, ANIMAL_NAMES_AR } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, RotateCcw, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameOverScreenProps {
  winner: Player | null;
  players: Player[];
  isCurrentPlayerWinner: boolean;
  onPlayAgain?: () => void;
  onGoHome?: () => void;
}

export function GameOverScreen({
  winner,
  players,
  isCurrentPlayerWinner,
  onPlayAgain,
  onGoHome,
}: GameOverScreenProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(true), 300);
    return () => clearTimeout(timer);
  }, []);

  if (!winner) return null;

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {showConfetti && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-20px`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
                backgroundColor: ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4"][
                  Math.floor(Math.random() * 5)
                ],
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          ))}
        </div>
      )}

      <Card className="w-full max-w-md animate-in zoom-in-95 duration-500">
        <CardContent className="pt-8 pb-6 text-center">
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 rounded-full bg-chart-2/20 flex items-center justify-center text-5xl animate-bounce">
              {ANIMAL_EMOJIS[winner.animal]}
            </div>
            <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-chart-2 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
          </div>

          <h1 className="text-3xl font-bold mb-2">
            {isCurrentPlayerWinner ? "أنت الفائز! 🎉" : `${winner.name} فاز!`}
          </h1>

          <p className="text-lg text-muted-foreground mb-6">
            {isCurrentPlayerWinner
              ? "احتفظت بالمال حتى النهاية!"
              : `${ANIMAL_NAMES_AR[winner.animal]} احتفظ بالمال حتى النهاية`}
          </p>

          <div className="bg-accent/50 rounded-md p-4 mb-6">
            <h3 className="font-semibold mb-3">اللاعبون</h3>
            <div className="flex flex-wrap justify-center gap-2">
              {players.map((player) => (
                <div
                  key={player.id}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm",
                    player.id === winner.id
                      ? "bg-chart-2/20 text-chart-2 font-medium"
                      : player.isAlive
                      ? "bg-muted"
                      : "bg-muted/50 text-muted-foreground line-through"
                  )}
                >
                  <span>{ANIMAL_EMOJIS[player.animal]}</span>
                  <span>{player.name}</span>
                  {player.id === winner.id && <span>👑</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:gap-4 sm:justify-center">
            {onPlayAgain && (
              <Button
                data-testid="button-play-again"
                onClick={onPlayAgain}
                className="gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                العب مجدداً
              </Button>
            )}
            {onGoHome && (
              <Button
                data-testid="button-go-home"
                variant="outline"
                onClick={onGoHome}
                className="gap-2"
              >
                <Home className="w-4 h-4" />
                الصفحة الرئيسية
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
