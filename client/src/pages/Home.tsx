import { useState } from "react";
import { useLocation } from "wouter";
import { ANIMALS, ANIMAL_EMOJIS, ANIMAL_NAMES_AR, type Animal } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus, LogIn, Palmtree } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [playerName, setPlayerName] = useState("");
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [roomCode, setRoomCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      toast({ title: "أدخل اسمك", variant: "destructive" });
      return;
    }
    if (!selectedAnimal) {
      toast({ title: "اختر حيوانك", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    
    // Store player info in sessionStorage for the game page
    sessionStorage.setItem("playerName", playerName.trim());
    sessionStorage.setItem("playerAnimal", selectedAnimal);
    sessionStorage.setItem("isHost", "true");
    
    navigate("/game");
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      toast({ title: "أدخل اسمك", variant: "destructive" });
      return;
    }
    if (!selectedAnimal) {
      toast({ title: "اختر حيوانك", variant: "destructive" });
      return;
    }
    if (!roomCode.trim() || roomCode.length !== 6) {
      toast({ title: "أدخل رمز الغرفة (6 أحرف)", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    
    sessionStorage.setItem("playerName", playerName.trim());
    sessionStorage.setItem("playerAnimal", selectedAnimal);
    sessionStorage.setItem("roomCode", roomCode.toUpperCase());
    sessionStorage.setItem("isHost", "false");
    
    navigate("/game");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-chart-1/5 flex flex-col">
      {/* Header */}
      <header className="p-4 text-center">
        <div className="inline-flex items-center gap-2 text-primary">
          <Palmtree className="w-8 h-8" />
          <h1 className="text-3xl font-extrabold tracking-tight">SLS Island</h1>
        </div>
        <p className="text-muted-foreground mt-1">لعبة الجزيرة - من يملك المال؟</p>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">مرحباً بك!</CardTitle>
            <CardDescription>
              أنشئ غرفة جديدة أو انضم لغرفة موجودة
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Player Name */}
            <div className="space-y-2">
              <Label htmlFor="playerName">اسمك</Label>
              <Input
                id="playerName"
                data-testid="input-player-name"
                placeholder="أدخل اسمك..."
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={20}
              />
            </div>

            {/* Animal Selection */}
            <div className="space-y-2">
              <Label>اختر حيوانك</Label>
              <div className="grid grid-cols-5 gap-2">
                {ANIMALS.map((animal) => (
                  <button
                    key={animal}
                    data-testid={`button-select-animal-${animal}`}
                    onClick={() => setSelectedAnimal(animal)}
                    className={cn(
                      "flex flex-col items-center gap-1 p-3 rounded-md transition-all",
                      "hover-elevate active-elevate-2",
                      selectedAnimal === animal
                        ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                        : "bg-accent"
                    )}
                  >
                    <span className="text-2xl">{ANIMAL_EMOJIS[animal]}</span>
                    <span className="text-xs font-medium">{ANIMAL_NAMES_AR[animal]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Create/Join Tabs */}
            <Tabs defaultValue="create" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="create" data-testid="tab-create-room">
                  <Plus className="w-4 h-4 ml-1" />
                  إنشاء غرفة
                </TabsTrigger>
                <TabsTrigger value="join" data-testid="tab-join-room">
                  <LogIn className="w-4 h-4 ml-1" />
                  انضمام
                </TabsTrigger>
              </TabsList>

              <TabsContent value="create" className="space-y-4 pt-4">
                <div className="bg-accent/50 rounded-md p-4 text-center">
                  <Users className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    ستحصل على رمز غرفة لمشاركته مع أصدقائك
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    5 - 10 لاعبين
                  </p>
                </div>

                <Button
                  data-testid="button-create-room"
                  className="w-full"
                  size="lg"
                  onClick={handleCreateRoom}
                  disabled={isLoading || !playerName.trim() || !selectedAnimal}
                >
                  {isLoading ? "جارٍ الإنشاء..." : "إنشاء غرفة جديدة"}
                </Button>
              </TabsContent>

              <TabsContent value="join" className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="roomCode">رمز الغرفة</Label>
                  <Input
                    id="roomCode"
                    data-testid="input-room-code"
                    placeholder="XXXXXX"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="text-center text-xl tracking-widest font-mono"
                    dir="ltr"
                  />
                </div>

                <Button
                  data-testid="button-join-room"
                  className="w-full"
                  size="lg"
                  onClick={handleJoinRoom}
                  disabled={isLoading || !playerName.trim() || !selectedAnimal || roomCode.length !== 6}
                >
                  {isLoading ? "جارٍ الانضمام..." : "انضمام للغرفة"}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-sm text-muted-foreground">
        <p>اكتشف من يملك المال قبل فوات الأوان!</p>
      </footer>
    </div>
  );
}
