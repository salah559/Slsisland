import { useEffect, useState } from "react";
import type { GamePhase } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Clock, MessageCircle, Vote, Trophy, Target, HelpCircle, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface PhaseHeaderProps {
  phase: GamePhase;
  currentRound: number;
  totalRounds: number;
  phaseEndTime: number | null;
}

const phaseConfig: Record<
  GamePhase,
  { label: string; icon: React.ReactNode; color: string }
> = {
  waiting: {
    label: "في انتظار اللاعبين",
    icon: <Users className="w-5 h-5" />,
    color: "bg-muted text-muted-foreground",
  },
  mission: {
    label: "المهمة السرية",
    icon: <Target className="w-5 h-5" />,
    color: "bg-chart-2/20 text-chart-2",
  },
  challenge: {
    label: "التحدي",
    icon: <HelpCircle className="w-5 h-5" />,
    color: "bg-chart-1/20 text-chart-1",
  },
  discussion: {
    label: "النقاش",
    icon: <MessageCircle className="w-5 h-5" />,
    color: "bg-primary/20 text-primary",
  },
  voting: {
    label: "التصويت",
    icon: <Vote className="w-5 h-5" />,
    color: "bg-destructive/20 text-destructive",
  },
  results: {
    label: "النتائج",
    icon: <Users className="w-5 h-5" />,
    color: "bg-accent text-accent-foreground",
  },
  gameOver: {
    label: "انتهت اللعبة",
    icon: <Trophy className="w-5 h-5" />,
    color: "bg-chart-2/20 text-chart-2",
  },
};

export function PhaseHeader({
  phase,
  currentRound,
  totalRounds,
  phaseEndTime,
}: PhaseHeaderProps) {
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!phaseEndTime) {
      setTimeLeft(null);
      return;
    }

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((phaseEndTime - Date.now()) / 1000));
      setTimeLeft(remaining);
    }, 100);

    return () => clearInterval(interval);
  }, [phaseEndTime]);

  const config = phaseConfig[phase];

  return (
    <div className="flex items-center justify-between p-4 border-b bg-card">
      <div className="flex items-center gap-3">
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", config.color)}>
          {config.icon}
        </div>
        <div>
          <h2 className="font-bold text-lg">{config.label}</h2>
          <p className="text-sm text-muted-foreground">
            الجولة {currentRound} من {totalRounds}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {timeLeft !== null && timeLeft > 0 && (
          <Badge
            variant="outline"
            className={cn(
              "gap-1 text-base font-bold px-3 py-1",
              timeLeft <= 10 && "text-destructive border-destructive animate-pulse"
            )}
          >
            <Clock className="w-4 h-4" />
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </Badge>
        )}
      </div>
    </div>
  );
}
