import type { Hint, HintStrength } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface HintCardProps {
  hint: Hint;
}

const strengthConfig: Record<HintStrength, { label: string; color: string; bg: string }> = {
  weak: {
    label: "تلميح ضعيف",
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
  medium: {
    label: "تلميح متوسط",
    color: "text-chart-2",
    bg: "bg-chart-2/20",
  },
  strong: {
    label: "تلميح قوي",
    color: "text-chart-1",
    bg: "bg-chart-1/20",
  },
};

export function HintCard({ hint }: HintCardProps) {
  const config = strengthConfig[hint.strength];

  return (
    <Card className={cn("border-2", config.bg)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", config.bg)}>
            {hint.strength === "strong" ? (
              <Sparkles className={cn("w-5 h-5", config.color)} />
            ) : (
              <Lightbulb className={cn("w-5 h-5", config.color)} />
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={cn("text-xs font-semibold", config.color)}>
                {config.label}
              </span>
              {hint.strength === "strong" && (
                <span className="text-xs animate-pulse">✨</span>
              )}
            </div>
            <p className="text-sm leading-relaxed">{hint.content}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
