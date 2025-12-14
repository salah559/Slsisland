import { useEffect, useState } from "react";
import type { Player, VoteResult } from "@shared/schema";
import { ANIMAL_EMOJIS } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Users, ArrowRight, Coins } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultsPanelProps {
  players: Player[];
  votes: Record<string, string>;
  eliminatedPlayerId: string | null;
  wasMoneyHolder: boolean;
  newMoneyHolderId: string | null;
}

export function ResultsPanel({
  players,
  votes,
  eliminatedPlayerId,
  wasMoneyHolder,
  newMoneyHolderId,
}: ResultsPanelProps) {
  const [showResults, setShowResults] = useState(false);
  const [showElimination, setShowElimination] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setShowResults(true), 500);
    const timer2 = setTimeout(() => setShowElimination(true), 2000);
    const timer3 = setTimeout(() => setShowTransfer(true), 3500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // Calculate vote counts
  const voteCounts: Record<string, number> = {};
  Object.values(votes).forEach((targetId) => {
    voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
  });

  const maxVotes = Math.max(...Object.values(voteCounts), 1);
  const eliminatedPlayer = players.find((p) => p.id === eliminatedPlayerId);
  const newMoneyHolder = players.find((p) => p.id === newMoneyHolderId);

  const sortedPlayers = [...players]
    .filter((p) => p.isAlive || p.id === eliminatedPlayerId)
    .sort((a, b) => (voteCounts[b.id] || 0) - (voteCounts[a.id] || 0));

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="text-center pb-2">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Users className="w-5 h-5" />
          <CardTitle className="text-lg">نتائج التصويت</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className={cn("space-y-3 transition-opacity duration-500", showResults ? "opacity-100" : "opacity-0")}>
          {sortedPlayers.map((player, index) => {
            const voteCount = voteCounts[player.id] || 0;
            const isEliminated = player.id === eliminatedPlayerId;

            return (
              <div
                key={player.id}
                className={cn(
                  "flex items-center gap-3 p-2 rounded-md transition-all duration-500",
                  isEliminated && showElimination && "bg-destructive/10 ring-2 ring-destructive"
                )}
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-lg">
                  {ANIMAL_EMOJIS[player.animal]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm truncate">{player.name}</span>
                    <span className="text-sm font-bold">{voteCount} أصوات</span>
                  </div>
                  <Progress
                    value={(voteCount / maxVotes) * 100}
                    className={cn(
                      "h-2",
                      isEliminated && "[&>div]:bg-destructive"
                    )}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {showElimination && eliminatedPlayer && (
          <div className="pt-4 border-t animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive rounded-full">
                <span className="text-2xl">{ANIMAL_EMOJIS[eliminatedPlayer.animal]}</span>
                <span className="font-semibold">{eliminatedPlayer.name}</span>
                <span>تم إخراجه!</span>
              </div>

              {wasMoneyHolder && (
                <div className="mt-3 text-lg font-bold text-chart-2 flex items-center justify-center gap-2">
                  <span>💰</span>
                  <span>كان يملك المال!</span>
                </div>
              )}
            </div>
          </div>
        )}

        {showTransfer && wasMoneyHolder && newMoneyHolder && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-center gap-3 p-4 bg-chart-2/10 rounded-md">
              <div className="text-center">
                <span className="text-2xl">{ANIMAL_EMOJIS[eliminatedPlayer!.animal]}</span>
                <p className="text-xs text-muted-foreground mt-1">السابق</p>
              </div>
              
              <div className="flex items-center gap-1 text-chart-2">
                <Coins className="w-5 h-5 animate-bounce" />
                <ArrowRight className="w-4 h-4" />
              </div>
              
              <div className="text-center">
                <span className="text-2xl">{ANIMAL_EMOJIS[newMoneyHolder.animal]}</span>
                <p className="text-xs font-medium mt-1">المالك الجديد</p>
              </div>
            </div>
            <p className="text-center text-sm text-muted-foreground mt-2">
              المال انتقل لشخص آخر!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
