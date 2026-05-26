import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Send, Paperclip, Search, MoreHorizontal, Phone, Video, MessageSquare } from "lucide-react";
import { useConversations, useConversation, useSendMessage } from "@/hooks/useApi";
import { useAuth } from "@/store/auth";

export const Route = createFileRoute("/dashboard/messages")({
  head: () => ({ meta: [{ title: "Messages — TalentStage" }] }),
  component: Messages,
});

function Messages() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const user = useAuth((s) => s.user);
  const { data: conversations } = useConversations();
  const { data: apiMessages } = useConversation(activeId ?? "");
  const sendMessage = useSendMessage();

  // Set first conversation as active when loaded
  useEffect(() => {
    if (conversations?.length && !activeId) {
      setActiveId(conversations[0].partner._id);
    }
  }, [conversations, activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [apiMessages]);

  // Conversation list
  const convList = conversations
    ? conversations.map((c) => ({
        id: c.partner._id,
        avatar: c.partner.avatar,
        name: c.partner.name,
        preview: c.lastMessage.content,
        time: new Date(c.lastMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        unread: c.unread > 0,
      }))
    : [];

  const currentConv = convList.find((c) => c.id === activeId);

  // Chat messages
  const chatMessages = apiMessages
    ? apiMessages.map((msg) => ({
        from: msg.sender._id === user?.id ? "me" : "them" as "me" | "them",
        text: msg.content,
        time: new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }))
    : [];

  const handleSend = () => {
    if (!input.trim() || !activeId) return;
    sendMessage.mutate({ receiver: activeId, content: input.trim() });
    setInput("");
  };

  return (
    <DashboardShell variant="freelancer" title="Messages" subtitle="Communicate with your clients and collaborators.">
      <div className="flex gap-0 rounded-2xl border border-border overflow-hidden" style={{ height: "calc(100vh - 14rem)" }}>
        {/* Conversation list */}
        <div className="w-72 shrink-0 border-r border-border bg-white flex flex-col">
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                placeholder="Search messages…"
                className="w-full rounded-xl border border-border bg-gray-50 pl-9 pr-3 py-2 text-xs outline-none focus:border-primary/30"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {convList.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-10 text-center px-4">
                <MessageSquare className="h-8 w-8 text-muted-foreground mb-3 opacity-40" />
                <div className="text-xs font-semibold text-foreground">No conversations yet</div>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Send a message to a client or freelancer to start.
                </p>
              </div>
            ) : (
              convList.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setActiveId(m.id)}
                  className={`w-full flex items-start gap-3 rounded-xl p-3 text-left transition ${
                    activeId === m.id ? "bg-primary/12 border border-primary/25" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="relative h-9 w-9 shrink-0 rounded-xl bg-gradient-primary flex items-center justify-center text-xs font-bold text-white">
                    {m.avatar}
                    {m.unread && (
                      <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-accent border-2 border-background" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold truncate">{m.name}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0 ml-1">{m.time}</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">{m.preview}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex flex-1 flex-col bg-background/30">
          {currentConv ? (
            <>
              {/* Chat header */}
              <div className="flex items-center justify-between border-b border-border px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="relative h-9 w-9 rounded-xl bg-gradient-primary flex items-center justify-center text-xs font-bold text-white">
                    {currentConv.avatar}
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-neon-green border-2 border-background" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{currentConv.name}</div>
                    <div className="text-[10px] text-neon-green">Online · Responds in &lt; 2h</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="rounded-lg p-2 text-muted-foreground hover:bg-gray-50 hover:text-foreground transition">
                    <Phone className="h-4 w-4" />
                  </button>
                  <button className="rounded-lg p-2 text-muted-foreground hover:bg-gray-50 hover:text-foreground transition">
                    <Video className="h-4 w-4" />
                  </button>
                  <button className="rounded-lg p-2 text-muted-foreground hover:bg-gray-50 hover:text-foreground transition">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                <AnimatePresence initial={false}>
                  {chatMessages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className={`flex ${msg.from === "me" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${
                        msg.from === "me"
                          ? "bg-gradient-primary text-white rounded-br-sm"
                          : "bg-card/80 border border-border text-foreground rounded-bl-sm"
                      }`}>
                        {msg.text}
                        <div className={`text-[9px] mt-1 ${msg.from === "me" ? "text-white/60 text-right" : "text-muted-foreground"}`}>
                          {msg.time}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Typing indicator */}
                <div className="flex justify-start">
                  <div className="bg-card/80 border border-border rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                        className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
                      />
                    ))}
                  </div>
                </div>

                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="border-t border-border p-4">
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-gray-50 px-4 py-2.5">
                  <button className="text-muted-foreground hover:text-foreground transition">
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                    placeholder="Type a message…"
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                  <button
                    onClick={handleSend}
                    disabled={sendMessage.isPending}
                    className="rounded-xl bg-gradient-primary p-2 text-white shadow-glow hover:opacity-90 transition disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Empty state for right panel */
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center px-6">
              <MessageSquare className="h-10 w-10 text-muted-foreground opacity-30" />
              <div className="text-sm font-semibold text-foreground">Select a conversation</div>
              <p className="text-xs text-muted-foreground">
                Choose a conversation from the list to start messaging.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
