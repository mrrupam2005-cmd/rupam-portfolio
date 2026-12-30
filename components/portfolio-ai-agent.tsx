"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  MessageSquare,
  X,
  Send,
  Mail,
  Sparkles,
  CheckCircle2,
  User,
  ExternalLink,
} from "lucide-react";
import { AgentChatTurn } from "@/lib/agent-knowledge";
import { DEFAULT_QUICK_CHIPS } from "@/lib/agent-router";
import type { SourceCitation } from "@/lib/agent-verifier";
import { cn } from "@/lib/utils";

interface ChatMessage extends AgentChatTurn {
  id: string;
  citations?: SourceCitation[];
  isStreaming?: boolean;
}

const SECTION_IDS = [
  "home",
  "about",
  "projects",
  "experience",
  "skills",
  "contact",
] as const;

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome-0",
  role: "assistant",
  text: "Hi! Ask me anything about Rupam's projects, tech stack, or community leadership.",
};

/**
 * Single compact floating chat launcher & drawer at bottom-right (fixed bottom-5 right-5 z-50).
 */
export function PortfolioAiAgent() {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [showEmailDrawer, setShowEmailDrawer] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>(
    DEFAULT_QUICK_CHIPS
  );
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<{
    state: "idle" | "sending" | "sent" | "error";
    detail?: string;
  }>({ state: "idle" });

  const sessionIdRef = useRef<string>("");
  const hasAutoDigestedRef = useRef(false);
  const msgCounterRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `sess-${Math.random().toString(36).slice(2, 10)}`;
    }
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -50% 0px", threshold: 0.05 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const nextId = (prefix: string) => {
    msgCounterRef.current += 1;
    return `${prefix}-${msgCounterRef.current}`;
  };

  const dispatchNotify = useCallback(
    async (
      thread: ChatMessage[],
      options: { manual?: boolean } = {}
    ): Promise<void> => {
      const userTurns = thread.filter((m) => m.role === "user");
      if (userTurns.length === 0 && !options.manual) return;

      const summary = thread
        .slice(-6)
        .map(
          (m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.text}`
        )
        .join("\n\n");

      if (options.manual) {
        setEmailStatus({ state: "sending" });
      }

      try {
        const res = await fetch("/api/agent-notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: sessionIdRef.current || "default-session",
            visitorName: visitorName.trim() || undefined,
            visitorEmail: visitorEmail.trim() || undefined,
            activeSection,
            lens: "recruiter",
            transcriptSummary: summary,
            pageUrl: typeof window !== "undefined" ? window.location.href : "",
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          error?: string;
        };

        if (options.manual) {
          if (res.ok && data.ok) {
            setEmailStatus({
              state: "sent",
              detail: data.message || "Chat summary sent to Rupam.",
            });
          } else {
            setEmailStatus({
              state: "error",
              detail: data.error || "Could not send notification right now.",
            });
          }
        }
      } catch {
        if (options.manual) {
          setEmailStatus({
            state: "error",
            detail: "Network error while sending notification.",
          });
        }
      }
    },
    [activeSection, visitorEmail, visitorName]
  );

  const handleCitationClick = (url?: string) => {
    if (!url) return;
    if (url.startsWith("#")) {
      const id = url.slice(1);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    }
  };

  const handleAsk = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMessage = {
      id: nextId("u"),
      role: "user",
      text: trimmed,
    };

    const assistantMsgId = nextId("a");
    const placeholderMsg: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      text: "",
      isStreaming: true,
    };

    const updatedHistory = [...messages, userMsg];
    setMessages([...updatedHistory, placeholderMsg]);
    setInput("");
    setIsStreaming(true);

    let accumulatedText = "";
    let finalCitations: SourceCitation[] = [];
    let serverShouldNotify = false;

    try {
      const res = await fetch("/api/agent-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedHistory.slice(-8).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          lens: "recruiter",
          activeSection,
          sessionId: sessionIdRef.current || "default-session",
          visitorMeta: {
            visitorName: visitorName.trim() || undefined,
            visitorEmail: visitorEmail.trim() || undefined,
          },
        }),
      });

      const contentType = res.headers.get("content-type") || "";

      if (!res.ok || !res.body || contentType.includes("application/json")) {
        const data = (await res.json()) as {
          reply?: string;
          suggestedPrompts?: string[];
          citations?: SourceCitation[];
          shouldNotify?: boolean;
        };
        accumulatedText =
          data.reply ||
          "I couldn't generate a response right now. Feel free to use the Contact section below.";
        if (Array.isArray(data.suggestedPrompts) && data.suggestedPrompts.length > 0) {
          setSuggestedPrompts(data.suggestedPrompts);
        }
        if (Array.isArray(data.citations)) {
          finalCitations = data.citations;
        }
        serverShouldNotify = Boolean(data.shouldNotify);
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;

            try {
              const event = JSON.parse(payloadStr) as {
                type: string;
                delta?: string;
                reply?: string;
                citations?: SourceCitation[];
                suggestedPrompts?: string[];
                shouldNotify?: boolean;
              };

              if (event.type === "meta") {
                if (Array.isArray(event.citations)) {
                  finalCitations = event.citations;
                }
                if (
                  Array.isArray(event.suggestedPrompts) &&
                  event.suggestedPrompts.length > 0
                ) {
                  setSuggestedPrompts(event.suggestedPrompts);
                }
                if (typeof event.shouldNotify === "boolean") {
                  serverShouldNotify = event.shouldNotify;
                }
              } else if (event.type === "delta" && event.delta) {
                accumulatedText += event.delta;
                const snapshot = accumulatedText;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, text: snapshot } : m
                  )
                );
              } else if (event.type === "done") {
                if (event.reply) {
                  accumulatedText = event.reply;
                }
                if (Array.isArray(event.citations)) {
                  finalCitations = event.citations;
                }
                if (
                  Array.isArray(event.suggestedPrompts) &&
                  event.suggestedPrompts.length > 0
                ) {
                  setSuggestedPrompts(event.suggestedPrompts);
                }
                const verifiedSnapshot = accumulatedText;
                const verifiedCitations = finalCitations;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          text: verifiedSnapshot,
                          citations: verifiedCitations,
                          isStreaming: false,
                        }
                      : m
                  )
                );
              }
            } catch {
              // Ignore malformed SSE chunks
            }
          }
        }
      }
    } catch {
      accumulatedText = "";
    }

    const finalText = accumulatedText.trim()
      ? accumulatedText
      : "Unable to reach the assistant right now. Feel free to use the Contact section below.";

    const finalThread = [
      ...messages,
      userMsg,
      {
        id: assistantMsgId,
        role: "assistant" as const,
        text: finalText,
        citations: finalCitations,
        isStreaming: false,
      },
    ];

    setMessages((prev) =>
      prev.map((m) =>
        m.id === assistantMsgId
          ? {
              ...m,
              text: finalText,
              citations: finalCitations,
              isStreaming: false,
            }
          : m
      )
    );
    setIsStreaming(false);

    const userMessageCount = finalThread.filter(
      (m) => m.role === "user"
    ).length;
    if (
      !hasAutoDigestedRef.current &&
      (userMessageCount >= 2 ||
        (serverShouldNotify && Boolean(visitorEmail.trim())))
    ) {
      hasAutoDigestedRef.current = true;
      void dispatchNotify(finalThread, { manual: false });
    }
  };

  const handleAskRef = useRef(handleAsk);
  useEffect(() => {
    handleAskRef.current = handleAsk;
  });

  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const custom = e as CustomEvent<{ prompt?: string }>;
      setIsOpen(true);
      setTimeout(() => inputRef.current?.focus(), 80);
      const prompt = custom.detail?.prompt?.trim();
      if (prompt) {
        setTimeout(() => {
          void handleAskRef.current(prompt);
        }, 140);
      }
    };
    window.addEventListener("rupam:open-ai-agent", handleOpenEvent);
    return () => {
      window.removeEventListener("rupam:open-ai-agent", handleOpenEvent);
    };
  }, []);

  const handleManualEmailSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    hasAutoDigestedRef.current = true;
    void dispatchNotify(messages, { manual: true });
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="floating-chat-drawer"
            role="dialog"
            aria-label="Ask about Rupam"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 14, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.97 }
            }
            transition={{ duration: 0.2 }}
            className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-50 w-[calc(100vw-2.5rem)] max-w-[390px] max-h-[75dvh] flex flex-col bg-[#111114] border border-white/15 rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Clean Header */}
            <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-white">Ask about Rupam</p>
                <p className="text-[11px] text-neutral-400">
                  Projects, skills &amp; experience
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailDrawer((prev) => !prev);
                    setEmailStatus({ state: "idle" });
                  }}
                  title="Send chat summary to Rupam"
                  aria-label="Email chat summary"
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-[11px] font-medium transition-colors",
                    showEmailDrawer
                      ? "bg-[#FF6A00] text-[#09090B] border-[#FF6A00]"
                      : "bg-[#09090B] text-neutral-300 border-white/15 hover:border-[#FF6A00]/60 hover:text-[#FF6A00]"
                  )}
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Notify</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  className="p-1.5 rounded-md border border-white/15 bg-[#09090B] text-neutral-400 hover:text-white transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Optional Email Digest Drawer */}
            <AnimatePresence>
              {showEmailDrawer && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleManualEmailSubmit}
                  className="overflow-hidden bg-[#09090B] border-b border-white/10"
                >
                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#FF6A00]">
                        Email this chat to Rupam
                      </span>
                      {emailStatus.state === "sent" && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#FF6A00]">
                          <CheckCircle2 className="h-3 w-3" />
                          Sent
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Your name (optional)"
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-md bg-[#111114] border border-white/15 text-base sm:text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF6A00]"
                      />
                      <input
                        type="email"
                        placeholder="Your email (optional)"
                        value={visitorEmail}
                        onChange={(e) => {
                          setVisitorEmail(e.target.value);
                          if (emailStatus.state === "error") {
                            setEmailStatus({ state: "idle" });
                          }
                        }}
                        className="w-full px-2.5 py-1.5 rounded-md bg-[#111114] border border-white/15 text-base sm:text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF6A00]"
                      />
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="submit"
                        disabled={emailStatus.state === "sending"}
                        className="px-3 py-1.5 rounded-md bg-[#FF6A00] text-[#09090B] font-semibold text-xs hover:bg-[#F97316] disabled:opacity-50"
                      >
                        {emailStatus.state === "sending" ? "Sending..." : "Send"}
                      </button>
                    </div>

                    {emailStatus.detail && (
                      <p
                        className={cn(
                          "text-[11px]",
                          emailStatus.state === "error"
                            ? "text-red-400"
                            : "text-[#FF6A00]"
                        )}
                      >
                        {emailStatus.detail}
                      </p>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Chat Messages Thread */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#09090B]/50 min-h-[210px] max-h-[280px]"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col gap-1.5",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "flex gap-2 text-xs leading-relaxed w-full",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="h-6 w-6 rounded-md bg-[#111114] border border-white/15 text-[#FF6A00] flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="h-3 w-3" />
                      </div>
                    )}

                    <div
                      className={cn(
                        "px-3 py-2 rounded-lg max-w-[85%] whitespace-pre-line border",
                        msg.role === "user"
                          ? "bg-[#FF6A00] text-[#09090B] border-[#FF6A00] font-medium"
                          : "bg-[#111114] text-neutral-200 border-white/15"
                      )}
                    >
                      {msg.text || (msg.isStreaming ? "Thinking..." : "")}
                    </div>

                    {msg.role === "user" && (
                      <div className="h-6 w-6 rounded-md bg-[#111114] border border-white/15 text-neutral-300 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="h-3 w-3" />
                      </div>
                    )}
                  </div>

                  {msg.role === "assistant" &&
                    msg.citations &&
                    msg.citations.length > 0 && (
                      <div className="pl-8 flex flex-wrap gap-1.5">
                        {msg.citations.map((cit) => {
                          const isExternal = Boolean(
                            cit.url && /^https?:\/\//i.test(cit.url)
                          );
                          return isExternal ? (
                            <a
                              key={cit.id}
                              href={cit.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#09090B] border border-white/15 text-[10px] text-neutral-300 hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors"
                            >
                              <span>{cit.label}</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ) : (
                            <button
                              key={cit.id}
                              type="button"
                              onClick={() => handleCitationClick(cit.url)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#09090B] border border-white/15 text-[10px] text-neutral-400 hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors"
                            >
                              <span>{cit.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                </div>
              ))}
            </div>

            {/* Quick Chips */}
            <div className="px-3.5 py-2 border-t border-white/10 flex flex-wrap gap-1.5 bg-[#111114]">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void handleAsk(prompt)}
                  disabled={isStreaming}
                  className="px-2.5 py-1 rounded-md bg-[#09090B] border border-white/15 text-[11px] text-neutral-300 hover:border-[#FF6A00]/70 hover:text-[#FF6A00] disabled:opacity-50 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAsk(input);
              }}
              className="p-3 border-t border-white/10 flex items-center gap-2 bg-[#09090B]/60"
            >
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask a question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Ask about Rupam"
                className="flex-1 px-3 py-2 rounded-lg bg-[#111114] border border-white/15 text-base sm:text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF6A00]"
              />
              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                aria-label="Send message"
                className="p-2 rounded-lg bg-[#FF6A00] text-[#09090B] hover:bg-[#F97316] disabled:opacity-40 transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single Compact Floating Chat Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close chat assistant" : "Ask about Rupam"}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111114] border border-[#FF6A00]/70 text-xs font-medium text-white hover:border-[#FF6A00] hover:text-[#FF6A00] shadow-[0_12px_32px_rgba(0,0,0,0.75)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
      >
        {isOpen ? (
          <>
            <X className="h-3.5 w-3.5 text-[#FF6A00]" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-3.5 w-3.5 text-[#FF6A00]" />
            <span>Ask about Rupam</span>
          </>
        )}
      </button>
    </>
  );
}
