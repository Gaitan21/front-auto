"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export const dynamic = 'force-dynamic';
import {
  MessageCircle,
  Send,
  Loader2,
  ArrowLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { useAuth } from "@/lib/supabase/auth-provider";
import { supabaseClient } from "@/lib/supabase/client";

interface Msg {
  id: string;
  from_user_id: string;
  to_user_id: string;
  contenu: string;
  lu: boolean;
  created_at: string;
  part_id?: string | null;
}

export default function MessagingPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading } = useAuth();
  const initialTo = params.get("to") ?? "";
  const partId = params.get("part");

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<string>(initialTo);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [partContext, setPartContext] = useState<any | null>(null);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) router.push("/auth/connexion?next=/messagerie");
  }, [user, loading, router]);

  // Charge conversations
  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    async function load() {
      const { data } = await supabaseClient
        .from("messages")
        .select("*, from:users!messages_from_user_id_fkey(id, email, prenom, nom), to:users!messages_to_user_id_fkey(id, email, prenom, nom)")
        .or(`from_user_id.eq.${uid},to_user_id.eq.${uid}`)
        .order("created_at", { ascending: false })
        .limit(100);
      // Grouper par interlocuteur
      const groups: Record<string, any> = {};
      for (const m of data ?? []) {
        const otherId = m.from_user_id === uid ? m.to_user_id : m.from_user_id;
        if (!groups[otherId]) {
          groups[otherId] = {
            otherId,
            other: m.from_user_id === uid ? m.to : m.from,
            lastMessage: m,
            unread: 0,
          };
        }
        if (!m.lu && m.to_user_id === uid) groups[otherId].unread++;
      }
      setConversations(Object.values(groups).sort((a, b) => new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime()));
    }
    load();
  }, [user]);

  // Charge messages de la conversation active
  useEffect(() => {
    if (!user || !activeId) return;
    const uid = user.id;
    async function loadMsgs() {
      const { data } = await supabaseClient
        .from("messages")
        .select("*")
        .or(`and(from_user_id.eq.${uid},to_user_id.eq.${activeId}),and(from_user_id.eq.${activeId},to_user_id.eq.${uid})`)
        .order("created_at", { ascending: true });
      setMessages((data ?? []) as Msg[]);
      // Marquer comme lus
      if (data) {
        const unread = data.filter((m: any) => m.to_user_id === uid && !m.lu);
        for (const m of unread) {
          await supabaseClient.from("messages").update({ lu: true }).eq("id", m.id);
        }
      }
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    loadMsgs();
  }, [user, activeId]);

  // Charge contexte pièce si partId
  useEffect(() => {
    if (!partId) {
      setPartContext(null);
      return;
    }

    async function loadPartContext() {
      const { data } = await supabaseClient
        .from("parts")
        .select("id, titre, prix, photos")
        .eq("id", partId)
        .maybeSingle();
      setPartContext(data);
    }

    void loadPartContext();
  }, [partId]);

  // Realtime subscription
  useEffect(() => {
    if (!user) return;
    const sub = supabaseClient
      .channel("messages-realtime")
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload: any) => {
          const msg = payload.new as Msg;
          // Si le message appartient à la conversation active : ajout + marquer lu
          if (!user) return;
          if ((msg.from_user_id === activeId && msg.to_user_id === user.id) ||
              (msg.from_user_id === user.id && msg.to_user_id === activeId)) {
            setMessages((prev) => [...prev, msg]);
            if (msg.to_user_id === user.id) {
              supabaseClient.from("messages").update({ lu: true }).eq("id", msg.id);
            }
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
          }
        }
      )
      .subscribe();
    return () => { sub.unsubscribe(); };
  }, [user, activeId]);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!user || !activeId || !input.trim()) return;
    setSending(true);
    const payload: any = {
      from_user_id: user.id,
      to_user_id: activeId,
      contenu: input.trim(),
      lu: false,
    };
    if (partId) payload.part_id = partId;
    const { error } = await supabaseClient.from("messages").insert(payload);
    setSending(false);
    if (error) {
      toast.error("Échec de l'envoi");
      return;
    }
    setInput("");
  }

  if (loading || !user) {
    return (
      <div className="container-app py-20">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement...
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/compte" className="hover:text-primary">Mon compte</Link>
        <span>/</span>
        <span className="text-foreground">Messagerie</span>
      </nav>

      <div className="mt-4 grid h-[70vh] grid-cols-1 gap-3 rounded-xl border border-border bg-white sm:grid-cols-[280px_1fr]">
        {/* Liste conversations */}
        <aside className={`flex flex-col border-r border-border ${activeId && "hidden sm:flex"}`}>
          <div className="border-b border-border p-3">
            <h2 className="text-sm font-semibold">Conversations</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                <MessageCircle className="mx-auto h-8 w-8 text-muted-foreground/40" />
                <p className="mt-2">Aucune conversation.</p>
              </div>
            ) : (
              <ul>
                {conversations.map((c) => (
                  <li key={c.otherId}>
                    <button
                      onClick={() => setActiveId(c.otherId)}
                      className={`flex w-full items-center gap-3 border-b border-border p-3 text-left transition-colors ${activeId === c.otherId ? "bg-primary/5" : "hover:bg-slate-50"}`}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {c.other?.prenom?.[0] ?? c.other?.email?.[0]?.toUpperCase() ?? "?"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{c.other?.prenom ?? c.other?.email}</p>
                        <p className="truncate text-xs text-muted-foreground">{c.lastMessage.contenu}</p>
                      </div>
                      {c.unread > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                          {c.unread}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Conversation active */}
        <section className={`flex flex-col ${!activeId && "hidden sm:flex"}`}>
          {!activeId ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <div className="text-center">
                <MessageCircle className="mx-auto h-10 w-10 text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">Sélectionnez une conversation</p>
              </div>
            </div>
          ) : (
            <>
              <header className="flex items-center gap-2 border-b border-border p-3">
                <button onClick={() => setActiveId("")} className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 sm:hidden">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <p className="text-sm font-semibold">
                  {conversations.find((c) => c.otherId === activeId)?.other?.prenom ?? "Discussion"}
                </p>
              </header>

              {/* Contexte pièce */}
              {partContext && (
                <div className="flex items-center gap-2 border-b border-border bg-slate-50 p-2">
                  <div className="h-10 w-10 overflow-hidden rounded bg-slate-200">
                    {partContext.photos?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={partContext.photos[0]} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/piece/${partContext.id}`} className="line-clamp-1 text-xs font-semibold hover:text-primary">{partContext.titre}</Link>
                    <p className="text-xs text-primary font-bold">{Number(partContext.prix).toLocaleString("fr-FR")} €</p>
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {messages.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">Démarrez la conversation.</p>
                ) : (
                  messages.map((m) => {
                    const mine = m.from_user_id === user.id;
                    return (
                      <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-slate-100 text-foreground"}`}>
                          <p className="whitespace-pre-line">{m.contenu}</p>
                          <p className={`mt-1 text-[10px] ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {new Date(m.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                            {mine && m.lu && <Check className="ml-1 inline h-3 w-3" />}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Composer */}
              <form onSubmit={send} className="flex items-center gap-2 border-t border-border p-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="h-10 flex-1 rounded-full border border-input bg-slate-50 px-4 text-sm focus:border-primary focus:bg-white focus:outline-none"
                />
                <button type="submit" disabled={sending || !input.trim()} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
