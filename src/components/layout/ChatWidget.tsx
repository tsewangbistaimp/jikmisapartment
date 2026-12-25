import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X, Loader2, FileText } from "lucide-react";
import { SITE } from "@/data/content";
import { cn } from "@/lib/utils";

// Jikmis Assistant: the website chat button (AI assistant, Steps 5, 8, 10 and 13).
//
// It only talks to the "assistant-chat" Supabase Edge Function. That function
// holds the AI key and every rule (AI on/off, budget, limits); this file has
// no secrets. The public anon key is sent only because Supabase's gateway
// asks for it — it is the same public key the rest of the site already uses.
//
// The chat (messages + the secret chat token the server gives back) is kept
// in sessionStorage, so it survives moving between pages and a refresh, and
// is gone when the guest closes the tab.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const ENDPOINT = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, "")}/functions/v1/assistant-chat` : "";

const STORAGE_KEY = "jikmis-chat-v1";
const MAX_CHARS = 1000; // same limit as the server
const MAX_KEPT_MESSAGES = 60;

const FALLBACK = `Sorry, I'm having trouble answering right now. Please message reception on WhatsApp: ${SITE.phone}.`;

interface ChatVideo {
  url: string;
  title: string;
}

interface ChatMessage {
  /** staff = a reply from reception after they took over the chat (Step 13). */
  from: "guest" | "assistant" | "staff";
  text: string;
  /** A room video the server attached to the reply (AI assistant, Step 8). */
  video?: ChatVideo;
  /** PDF links the server attached to the reply (AI assistant, Step 10). */
  docs?: ChatDoc[];
}

interface ChatDoc {
  url: string;
  title: string;
}

// Only videos stored in this site's own Supabase "site-media" bucket are ever
// played, whatever the server sends back.
function safeVideo(value: unknown): ChatVideo | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as { type?: unknown; url?: unknown; title?: unknown };
  if (v.type !== undefined && v.type !== "video") return undefined;
  if (typeof v.url !== "string") return undefined;
  try {
    const u = new URL(v.url);
    const base = SUPABASE_URL ? new URL(SUPABASE_URL) : null;
    if (u.protocol !== "https:" || !base || u.host !== base.host) return undefined;
    if (!u.pathname.startsWith("/storage/v1/object/public/site-media/")) return undefined;
  } catch {
    return undefined;
  }
  return { url: v.url, title: typeof v.title === "string" ? v.title.slice(0, 120) : "Room video" };
}

// Only PDFs from this site's own Supabase document buckets are ever linked:
// the public bucket, or a private time-limited (signed) link for guests.
const DOC_PATHS = ["/storage/v1/object/public/documents-public/", "/storage/v1/object/sign/documents-private/"];
const MAX_DOCS = 2;

function safeDoc(value: unknown): ChatDoc | undefined {
  if (!value || typeof value !== "object") return undefined;
  const d = value as { type?: unknown; url?: unknown; title?: unknown };
  if (d.type !== "document" || typeof d.url !== "string") return undefined;
  try {
    const u = new URL(d.url);
    const base = SUPABASE_URL ? new URL(SUPABASE_URL) : null;
    if (u.protocol !== "https:" || !base || u.host !== base.host) return undefined;
    if (!DOC_PATHS.some((p) => u.pathname.startsWith(p))) return undefined;
  } catch {
    return undefined;
  }
  return { url: d.url, title: typeof d.title === "string" ? d.title.slice(0, 120) : "Document" };
}

function safeDocs(value: unknown): ChatDoc[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const docs = value
    .map((d) => safeDoc(d && typeof d === "object" ? { type: "document", ...(d as object) } : d))
    .filter((d): d is ChatDoc => !!d)
    .slice(0, MAX_DOCS);
  return docs.length > 0 ? docs : undefined;
}

interface StoredChat {
  token?: string;
  messages: ChatMessage[];
  /** Time of the newest reception reply already shown, so it isn't shown twice. */
  lastStaffAt?: string;
}

/** How often an open chat asks for new replies from reception. */
const POLL_MS = 5000;

function loadChat(): StoredChat {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { messages: [] };
    const parsed = JSON.parse(raw) as StoredChat;
    const messages = Array.isArray(parsed.messages)
      ? parsed.messages.filter(
          (m): m is ChatMessage =>
            !!m && (m.from === "guest" || m.from === "assistant" || m.from === "staff") && typeof m.text === "string"
        ).map((m) => ({ from: m.from, text: m.text, video: safeVideo(m.video), docs: safeDocs(m.docs) }))
      : [];
    return {
      token: typeof parsed.token === "string" ? parsed.token : undefined,
      messages,
      lastStaffAt: typeof parsed.lastStaffAt === "string" ? parsed.lastStaffAt : undefined,
    };
  } catch {
    return { messages: [] };
  }
}

function saveChat(chat: StoredChat) {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: chat.token,
        messages: chat.messages.slice(-MAX_KEPT_MESSAGES),
        lastStaffAt: chat.lastStaffAt,
      })
    );
  } catch {
    // Private mode / storage full: the chat still works, it just isn't remembered.
  }
}

// Turns web links and the reception WhatsApp number in a reply into links.
// Built from React elements only (never raw HTML), so a reply can't inject markup.
const LINK_RE = /(https?:\/\/[^\s)]+|\+977[\s-]?\d{10})/g;
function renderText(text: string): React.ReactNode[] {
  const parts = text.split(LINK_RE);
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const isPhone = part.startsWith("+977");
    const trimmed = isPhone ? part : part.replace(/[.,!?]+$/, "");
    const tail = part.slice(trimmed.length);
    const href = isPhone ? `https://wa.me/${part.replace(/\D/g, "")}` : trimmed;
    return (
      <React.Fragment key={i}>
        <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#ae3a33] underline underline-offset-2">
          {trimmed}
        </a>
        {tail}
      </React.Fragment>
    );
  });
}

export function ChatWidget() {
  const [open, setOpen] = React.useState(false);
  const [chat, setChat] = React.useState<StoredChat>(() => loadChat());
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => saveChat(chat), [chat]);

  React.useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [open, chat.messages.length, sending]);

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Phones: while the full-screen chat is open, the page behind it must not scroll.
  React.useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 639px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const addMessage = (m: ChatMessage, token?: string) =>
    setChat((c) => ({ ...c, token: token ?? c.token, messages: [...c.messages, m] }));

  // While the chat is open, ask every few seconds for new replies from
  // reception (only after reception takes over a chat do any exist). This call
  // never uses the AI, so it costs nothing.
  const chatRef = React.useRef(chat);
  chatRef.current = chat;
  React.useEffect(() => {
    if (!open || !chat.token || !ENDPOINT || !SUPABASE_ANON_KEY) return;
    let stopped = false;
    let busy = false;
    const poll = async () => {
      const current = chatRef.current;
      if (busy || stopped || !current.token) return;
      busy = true;
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ action: "poll", token: current.token, after: current.lastStaffAt }),
        });
        const data = (await res.json().catch(() => null)) as
          | { status?: string; messages?: { text?: unknown; at?: unknown }[] }
          | null;
        if (stopped || data?.status !== "ok" || !Array.isArray(data.messages)) return;
        const fresh = data.messages
          .filter((m): m is { text: string; at: string } => typeof m?.text === "string" && typeof m?.at === "string")
          .filter((m) => !current.lastStaffAt || m.at > current.lastStaffAt);
        if (fresh.length === 0) return;
        setChat((c) => ({
          ...c,
          messages: [...c.messages, ...fresh.map((m) => ({ from: "staff" as const, text: m.text.slice(0, 2000) }))],
          lastStaffAt: fresh[fresh.length - 1].at,
        }));
      } catch {
        // Offline for a moment: try again next time.
      } finally {
        busy = false;
      }
    };
    poll();
    const timer = window.setInterval(poll, POLL_MS);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [open, chat.token]);

  async function send() {
    const text = draft.trim();
    if (!text || sending) return;
    if (text.length > MAX_CHARS) return;
    setDraft("");
    addMessage({ from: "guest", text });
    setSending(true);

    let reply = FALLBACK;
    let newToken: string | undefined;
    let video: ChatVideo | undefined;
    let docs: ChatDoc[] | undefined;
    try {
      if (!ENDPOINT || !SUPABASE_ANON_KEY) throw new Error("Chat is not configured");
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(chat.token ? { message: text, token: chat.token } : { message: text }),
      });
      const data = (await res.json().catch(() => null)) as
        | { status?: string; reply?: string | null; token?: string; error?: string; media?: unknown }
        | null;
      if (data?.status === "invalid") {
        // A broken or old chat token: start a fresh chat next time.
        if (data.error?.includes("refresh")) setChat((c) => ({ ...c, token: undefined }));
        reply = data.error || FALLBACK;
      } else if (data && typeof data.reply === "string" && data.reply.trim()) {
        reply = data.reply;
        newToken = typeof data.token === "string" ? data.token : undefined;
        video = Array.isArray(data.media) ? data.media.map(safeVideo).find(Boolean) : undefined;
        docs = Array.isArray(data.media) ? safeDocs(data.media.filter((m) => safeDoc(m))) : undefined;
      } else if (data && data.reply === null) {
        reply = "";
      }
    } catch {
      reply = FALLBACK;
    } finally {
      if (reply) addMessage({ from: "assistant", text: reply, ...(video ? { video } : {}), ...(docs ? { docs } : {}) }, newToken);
      else if (newToken) setChat((c) => ({ ...c, token: newToken }));
      setSending(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  }

  const tooLong = draft.length > MAX_CHARS;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            key="chat-panel"
            role="dialog"
            aria-label="Chat with Jikmis Assistant"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.215, 0.61, 0.355, 1] }}
            className={cn(
              "fixed z-[60] flex flex-col overflow-hidden bg-surface",
              // Phones: the chat fills the whole screen; the X at the top closes it.
              "inset-0 h-[100dvh]",
              // Larger screens: a floating panel above the chat button.
              "sm:inset-auto sm:bottom-[84px] sm:right-4 sm:h-[560px] sm:max-h-[calc(100dvh-12rem)] sm:w-[380px] sm:rounded-3xl sm:shadow-[0_8px_30px_rgba(0,0,0,0.14)] dark:sm:border dark:sm:border-line",
              "lg:bottom-24 lg:right-6"
            )}
          >
            <header
              className="flex items-center justify-between gap-3 bg-chat px-5 py-3 text-white"
              style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
            >
              <div className="min-w-0">
                <p className="truncate text-base font-bold tracking-[-0.01em]">Jikmis Assistant</p>
                <p className="truncate text-[13px] text-white/75">Usually replies in seconds</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-page px-4 py-4" aria-live="polite">
              <Bubble from="assistant">
                {"Namaste! 🙏 I'm Jikmis Assistant. Ask me about rooms, prices, dates or the apartment.\nNamaste! Room, price, date ra apartment ko barema sodhnuhos."}
              </Bubble>
              {chat.messages.map((m, i) => (
                <React.Fragment key={i}>
                  <Bubble from={m.from}>{m.text}</Bubble>
                  {m.video && <VideoBubble video={m.video} />}
                  {m.docs?.map((d) => <DocBubble key={d.url} doc={d} />)}
                </React.Fragment>
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-[13px] text-ink-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Typing…
                </div>
              )}
            </div>

            <form
              className="border-t border-line bg-surface p-3"
              style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <div className="flex items-end gap-2">
                <label htmlFor="jikmis-chat-input" className="sr-only">
                  Your message
                </label>
                <textarea
                  id="jikmis-chat-input"
                  ref={inputRef}
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Type your message…"
                  className="max-h-28 min-h-12 min-w-0 flex-1 resize-none rounded-2xl border border-control bg-surface px-4 py-[11px] text-base text-ink-900 placeholder:text-ink-400 focus:border-accent-600 focus:inset-ring-1 focus:inset-ring-accent-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim() || tooLong}
                  aria-label="Send message"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold-500 text-white transition-colors hover:bg-gold-600 disabled:bg-control disabled:text-ink-500"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
              {tooLong ? (
                <p className="mt-1.5 text-[13px] text-red-600">Please keep your message under {MAX_CHARS} characters.</p>
              ) : (
                <p className="mt-2 text-xs leading-snug text-ink-500">
                  AI answers can be wrong. Reception confirms all bookings and prices.
                </p>
              )}
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Chat with us"}
        aria-expanded={open}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "fixed bottom-[84px] right-4 z-[60] h-14 w-14 items-center justify-center rounded-full bg-gold-500 text-white shadow-[0_4px_18px_rgba(0,0,0,0.22)] transition-colors hover:bg-gold-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 lg:bottom-6 lg:right-6",
          // While the chat is open on phones/tablets the panel has its own close button.
          open ? "hidden lg:flex" : "flex"
        )}
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </motion.button>
    </>
  );
}

function Bubble({ from, children }: { from: ChatMessage["from"]; children: string }) {
  const guest = from === "guest";
  return (
    <div className={cn("flex flex-col", guest ? "items-end" : "items-start")}>
      {from === "staff" && <span className="mb-1 ml-1 text-xs font-semibold text-accent-600">Reception</span>}
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-[1.5]",
          guest ? "rounded-br-[6px] bg-chat text-white" : "rounded-bl-[6px] bg-white text-navy-900"
        )}
      >
        {guest ? children : renderText(children)}
      </div>
    </div>
  );
}

function VideoBubble({ video }: { video: ChatVideo }) {
  return (
    <div className="flex justify-start">
      <figure className="w-[85%] overflow-hidden rounded-2xl rounded-bl-[6px] bg-white">
        <video
          src={video.url}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full bg-navy-900 object-contain"
          aria-label={video.title}
        />
        <figcaption className="px-4 py-2.5 text-[13px] text-navy-500">{video.title}</figcaption>
      </figure>
    </div>
  );
}

function DocBubble({ doc }: { doc: ChatDoc }) {
  return (
    <div className="flex justify-start">
      <a
        href={doc.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-[85%] items-center gap-3 rounded-2xl rounded-bl-[6px] bg-white px-4 py-3 text-[15px] text-navy-900 transition-colors hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
      >
        <FileText className="h-5 w-5 shrink-0 text-[#ae3a33]" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{doc.title}</span>
          <span className="block text-[13px] text-navy-500">PDF · tap to open</span>
        </span>
      </a>
    </div>
  );
}
