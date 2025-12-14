import { useState, useEffect } from "react";
import type { Challenge } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { HelpCircle, Clock } from "lucide-react";

interface ChallengeCardProps {
  challenge: Challenge;
  onSubmitAnswer: (answer: string) => void;
  phaseEndTime: number | null;
  hasSubmitted?: boolean;
}

export function ChallengeCard({
  challenge,
  onSubmitAnswer,
  phaseEndTime,
  hasSubmitted = false,
}: ChallengeCardProps) {
  const [answer, setAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(challenge.timeLimit);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!phaseEndTime) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((phaseEndTime - Date.now()) / 1000));
      setTimeLeft(remaining);

      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [phaseEndTime]);

  const handleSubmit = () => {
    if (answer.trim() && !hasSubmitted) {
      setIsSubmitting(true);
      onSubmitAnswer(answer.trim());
    }
  };

  const handleOptionSelect = (option: string) => {
    if (!hasSubmitted) {
      setIsSubmitting(true);
      onSubmitAnswer(option);
    }
  };

  const progress = (timeLeft / challenge.timeLimit) * 100;
  const isUrgent = timeLeft <= 5;

  return (
    <Card className="w-full max-w-lg mx-auto shadow-lg">
      <CardHeader className="text-center pb-2">
        <div className="flex items-center justify-center gap-2 mb-2">
          <HelpCircle className="w-5 h-5 text-primary" />
          <CardTitle className="text-lg">تحدي الجولة</CardTitle>
        </div>
        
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

      <CardContent className="space-y-4">
        <div className="bg-accent/50 rounded-md p-4 text-center">
          <p className="text-lg font-medium leading-relaxed">
            {challenge.question}
          </p>
        </div>

        {hasSubmitted ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-2">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-muted-foreground">تم إرسال إجابتك</p>
          </div>
        ) : challenge.options && challenge.options.length > 0 ? (
          <div className="grid gap-2">
            {challenge.options.map((option, index) => (
              <Button
                key={index}
                data-testid={`button-challenge-option-${index}`}
                variant="outline"
                className="w-full justify-start text-right h-auto py-3 px-4"
                onClick={() => handleOptionSelect(option)}
                disabled={isSubmitting || timeLeft === 0}
              >
                <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-sm font-bold ml-3">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </Button>
            ))}
          </div>
        ) : (
          <div className="flex gap-2">
            <Input
              data-testid="input-challenge-answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="اكتب إجابتك..."
              disabled={isSubmitting || timeLeft === 0}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
            <Button
              data-testid="button-submit-challenge"
              onClick={handleSubmit}
              disabled={!answer.trim() || isSubmitting || timeLeft === 0}
            >
              إرسال
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
