import { useState, useRef, useEffect } from "react";
import { ANIMAL_EMOJIS, type Message } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatPanelProps {
  messages: Message[];
  currentPlayerId: string;
  onSendMessage: (content: string) => void;
  disabled?: boolean;
}

export function ChatPanel({
  messages,
  currentPlayerId,
  onSendMessage,
  disabled = false,
}: ChatPanelProps) {
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !disabled) {
      onSendMessage(inputValue.trim());
      setInputValue("");
    }
  };

  return (
    <div className="flex flex-col h-full bg-card rounded-md">
      <div className="p-3 border-b">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          النقاش
        </h3>
      </div>

      <ScrollArea className="flex-1 p-3" ref={scrollRef}>
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm py-8">
              لا توجد رسائل بعد
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={message.playerId === currentPlayerId}
              />
            ))
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-3 border-t flex gap-2">
        <Input
          data-testid="input-chat-message"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={disabled ? "انتظر دورك..." : "اكتب رسالتك..."}
          disabled={disabled}
          className="flex-1"
        />
        <Button
          data-testid="button-send-message"
          type="submit"
          size="icon"
          disabled={disabled || !inputValue.trim()}
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}

function MessageBubble({
  message,
  isOwn,
}: {
  message: Message;
  isOwn: boolean;
}) {
  const animalEmoji = ANIMAL_EMOJIS[message.playerAnimal];

  if (message.isSystem) {
    return (
      <div className="flex justify-center">
        <div className="bg-chart-2/20 text-chart-2 px-3 py-1.5 rounded-full text-xs font-medium">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex gap-2",
        isOwn ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-lg shrink-0">
        {animalEmoji}
      </div>
      <div
        className={cn(
          "max-w-[75%] rounded-md p-2",
          isOwn ? "bg-primary text-primary-foreground" : "bg-muted"
        )}
      >
        {!isOwn && (
          <span className="text-xs font-medium block mb-0.5 opacity-70">
            {message.playerName}
          </span>
        )}
        <p className="text-sm break-words">{message.content}</p>
      </div>
    </div>
  );
}
