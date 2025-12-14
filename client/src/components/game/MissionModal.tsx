import { useState } from "react";
import type { Mission } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollText, Eye, EyeOff } from "lucide-react";

interface MissionModalProps {
  mission: Mission | null;
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export function MissionModal({
  mission,
  isOpen,
  onClose,
  onComplete,
}: MissionModalProps) {
  const [showMission, setShowMission] = useState(false);

  if (!mission) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-chart-2/20 flex items-center justify-center mb-2">
            <ScrollText className="w-6 h-6 text-chart-2" />
          </div>
          <DialogTitle className="text-xl">مهمتك السرية</DialogTitle>
          <DialogDescription>
            أنت تملك المال! نفّذ هذه المهمة دون أن يكتشفك أحد
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="relative">
            <div
              className={`bg-gradient-to-br from-chart-2/10 to-chart-2/5 rounded-md p-6 text-center transition-all duration-300 ${
                !showMission ? "blur-md" : ""
              }`}
            >
              <p className="text-lg font-medium leading-relaxed">
                {mission.description}
              </p>
            </div>

            {!showMission && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Button
                  data-testid="button-reveal-mission"
                  variant="outline"
                  onClick={() => setShowMission(true)}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  اضغط لكشف المهمة
                </Button>
              </div>
            )}
          </div>

          {showMission && (
            <div className="mt-4 p-3 bg-accent/50 rounded-md">
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <EyeOff className="w-4 h-4" />
                تذكر:
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• نفّذ المهمة بشكل طبيعي</li>
                <li>• لا تجعل الآخرين يشكون فيك</li>
                <li>• إذا نجحت، ستحصل على امتياز</li>
              </ul>
            </div>
          )}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            data-testid="button-mission-understood"
            onClick={() => {
              onClose();
            }}
            className="w-full"
          >
            فهمت! ابدأ اللعب
          </Button>
          {mission.completed === false && (
            <Button
              data-testid="button-complete-mission"
              variant="outline"
              onClick={onComplete}
              className="w-full"
            >
              أنجزت المهمة
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
