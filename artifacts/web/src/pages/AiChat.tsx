import { useState, useRef, useEffect } from "react";
import { useGetMe, useListAnthropicConversations, getListAnthropicConversationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

interface Message {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

const suggestions = [
  "إيه اكلت النهارده؟",
  "محتاج حديد أكتر؟",
  "وجبة صحية للغداء؟",
  "كالوري الكشري كام؟",
  "إزاي أخس بسرعة؟",
];

export default function AiChat() {
  const qc = useQueryClient();
  const { data: user } = useGetMe();
  const { data: conversations } = useListAnthropicConversations();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: `أهلاً ${user?.nameAr ?? ""}! أنا غذاء، مساعدك الغذائي الشخصي 🌿\nاسألني عن أي حاجة — سعرات الأكل، نصائح صحية، أو خطة وجباتك. أنا هنا!` }
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Update greeting when user loads
  useEffect(() => {
    if (user?.nameAr) {
      setMessages([{ role: "assistant", content: `أهلاً ${user.nameAr}! أنا غذاء، مساعدك الغذائي الشخصي 🌿\nاسألني عن أي حاجة — سعرات الأكل، نصائح صحية، أو خطة وجباتك. أنا هنا!` }]);
    }
  }, [user?.nameAr]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;
    const userMsg: Message = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);
    const assistantMsg: Message = { role: "assistant", content: "", streaming: true };
    setMessages(prev => [...prev, assistantMsg]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conversationId }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.type === "start" && data.conversationId) {
                  setConversationId(data.conversationId);
                } else if (data.type === "delta" && data.text) {
                  fullText += data.text;
                  setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { role: "assistant", content: fullText, streaming: true };
                    return updated;
                  });
                } else if (data.type === "done") {
                  setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { role: "assistant", content: fullText };
                    return updated;
                  });
                  qc.invalidateQueries({ queryKey: getListAnthropicConversationsQueryKey() });
                }
              } catch {}
            }
          }
        }
      }
    } catch {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: "عذراً، حدث خطأ. جرب تاني!" };
        return updated;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]" dir="rtl">
      <div className="mb-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">غ</div>
          المساعد الغذائي
        </h1>
        <p className="text-sm text-muted-foreground mt-1">اسأل غذاء عن أي حاجة تخص صحتك وأكلك</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              {msg.role === "user" ? <User className="w-4 h-4" /> : <div className="text-sm font-bold text-primary">غ</div>}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-primary text-primary-foreground rounded-tl-none"
                : "bg-card border rounded-tr-none"
            }`}>
              {msg.content || (msg.streaming ? <span className="animate-pulse">...</span> : null)}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {!isStreaming && messages.length <= 2 && (
        <div className="flex gap-2 flex-wrap mb-4">
          {suggestions.map(s => (
            <button key={s} onClick={() => sendMessage(s)}
              className="px-3 py-1.5 rounded-full text-sm bg-muted hover:bg-muted/80 text-muted-foreground transition-colors">
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
          placeholder="اسأل غذاء..."
          className="rounded-full h-12"
          disabled={isStreaming}
          data-testid="input-chat-message"
        />
        <Button
          size="icon"
          className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90 shrink-0"
          onClick={() => sendMessage(input)}
          disabled={isStreaming || !input.trim()}
          data-testid="button-send-message"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
