import { ANIMAL_EMOJIS, ANIMAL_NAMES_AR, type Player } from "@shared/schema";
import { cn } from "@/lib/utils";

interface PlayerCardProps {
  player: Player;
  isCurrentPlayer?: boolean;
  isMoneyHolder?: boolean;
  showMoneyIndicator?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

export function PlayerCard({
  player,
  isCurrentPlayer = false,
  isMoneyHolder = false,
  showMoneyIndicator = false,
  isSelected = false,
  onClick,
  compact = false,
}: PlayerCardProps) {
  const animalEmoji = ANIMAL_EMOJIS[player.animal];
  const animalName = ANIMAL_NAMES_AR[player.animal];

  return (
    <div
      data-testid={`player-card-${player.id}`}
      onClick={onClick}
      className={cn(
        "relative flex items-center gap-3 rounded-md p-3 transition-all duration-200",
        player.isAlive ? "bg-card" : "bg-muted/50 opacity-60 grayscale",
        isCurrentPlayer && "ring-2 ring-primary",
        isSelected && "ring-2 ring-chart-2 bg-chart-2/10",
        onClick && player.isAlive && "cursor-pointer hover-elevate active-elevate-2",
        compact ? "p-2 gap-2" : "p-3 gap-3"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-accent text-2xl",
          compact ? "w-10 h-10" : "w-14 h-14"
        )}
      >
        {animalEmoji}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "font-semibold truncate",
              compact ? "text-sm" : "text-base"
            )}
          >
            {player.name}
          </span>
          {isCurrentPlayer && (
            <span className="text-xs text-muted-foreground">(أنت)</span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">{animalName}</span>
      </div>

      {!player.isAlive && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 rounded-md">
          <span className="text-sm font-medium text-destructive">خارج اللعبة</span>
        </div>
      )}

      {showMoneyIndicator && isMoneyHolder && (
        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-chart-2 flex items-center justify-center text-sm animate-pulse">
          💰
        </div>
      )}

      {player.hasVoted && (
        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
          <svg className="w-3 h-3 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </div>
  );
}
