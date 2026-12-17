import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff, Send, Volume2 } from "lucide-react";
import { SUGGESTED_PROMPTS } from "../data/profile";
import type { TranscriptEntry, VoiceStatus } from "../hooks/useGeminiLive";

interface VoiceStudioProps {
  status: VoiceStatus;
  isMicMuted: boolean;
  errorMessage: string | null;
  assistantName: string;
  transcripts: TranscriptEntry[];
  audioLevel: number;
  onStart: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  onSendPrompt: (text: string) => void;
}

const BAR_WEIGHTS = [
  0.34, 0.56, 0.78, 0.94, 0.68, 0.88, 1.0, 0.76, 0.9, 0.64, 0.84, 0.52, 0.72,
  0.46, 0.6, 0.38,
];

export function VoiceStudio({
  status,
  isMicMuted,
  errorMessage,
  assistantName,
  transcripts,
  audioLevel,
  onStart,
  onStop,
  onToggleMute,
  onSendPrompt,
}: VoiceStudioProps) {
  const [draft, setDraft] = useState("");
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcripts]);

  const isActive =
    status === "connecting" || status === "connected" || status === "speaking";

  const statusLabel = (() => {
    switch (status) {
      case "connecting":
        return "Initialisation de la liaison vocale…";
      case "speaking":
        return `${assistantName} vous répond`;
      case "connected":
        return isMicMuted
          ? "Microphone coupé · Liaison active"
          : "À l'écoute · Parlez naturellement";
      case "error":
        return "Liaison interrompue";
      default:
        return "Prêt pour l'entretien vocal";
    }
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendPrompt(draft);
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E4DFD5] bg-[#FFFFFF] p-6 sm:p-8">
      <div>
        <div className="flex items-center justify-between gap-4 border-b border-[#EFECE4] pb-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#5C5852]">
              Assistant vocal · Voix masculine professionnelle
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#1A1917]">
              {assistantName}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-[#5C5852]">
            {isActive && (
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition-opacity ${
                  status === "speaking"
                    ? "bg-[#1F362C] opacity-100"
                    : "bg-[#1F362C] opacity-60"
                }`}
              />
            )}
            <span className="whitespace-nowrap">{statusLabel}</span>
          </div>
        </div>

        {/* Acoustic visualizer */}
        <div
          className="mt-6 flex h-24 items-center justify-center gap-1.5 rounded-xl bg-[#F7F4EC] px-6"
          aria-hidden="true"
        >
          {BAR_WEIGHTS.map((weight, idx) => {
            const idleScale = 0.14 + (idx % 3) * 0.04;
            const dynamicScale = isActive
              ? Math.min(
                  1,
                  Math.max(
                    0.18,
                    (status === "speaking" ? 0.36 : 0.2) +
                      audioLevel * weight * 0.88
                  )
                )
              : idleScale;
            return (
              <span
                key={idx}
                className="w-1.5 rounded-full bg-[#1F362C] transition-transform duration-150 ease-out"
                style={{
                  height: "56px",
                  transform: `scaleY(${dynamicScale.toFixed(3)})`,
                  opacity: isActive ? 0.92 : 0.28,
                }}
              />
            );
          })}
        </div>

        {/* Primary voice actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!isActive ? (
            <button
              type="button"
              onClick={onStart}
              className="transition-micro inline-flex min-h-[44px] flex-1 items-center justify-center gap-2.5 rounded-lg bg-[#1F362C] px-5 py-2.5 text-sm font-medium text-[#FAF8F3] hover:bg-[#162820] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F362C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="h-4 w-4 shrink-0" />
              <span>Démarrer l'entretien vocal</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleMute}
                className="transition-micro inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#D8D1C5] bg-[#FAF8F3] px-4 py-2.5 text-sm font-medium text-[#1A1917] hover:bg-[#EFEBE2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F362C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isMicMuted ? (
                  <>
                    <MicOff className="h-4 w-4 shrink-0 text-[#5C5852]" />
                    <span>Réactiver le micro</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 shrink-0 text-[#1F362C]" />
                    <span>Couper le micro</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onStop}
                className="transition-micro inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D8D1C5] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1A1917] hover:bg-[#F4F0E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F362C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PhoneOff className="h-4 w-4 shrink-0" />
                <span>Terminer</span>
              </button>
            </>
          )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#D8B4A6] bg-[#FDF6F3] px-4 py-3 text-xs leading-relaxed text-[#6E2C1B]"
          >
            {errorMessage}
          </div>
        )}

        {/* Transcript stream */}
        <div className="mt-6 border-t border-[#EFECE4] pt-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5C5852]">
              Transcription en direct
            </span>
            <span className="font-mono text-[11px] text-[#7A756D] tabular-nums">
              FR · Audio 24 kHz
            </span>
          </div>

          <div className="mt-3 h-40 overflow-y-auto pr-1 space-y-3 text-sm leading-relaxed">
            {transcripts.length === 0 ? (
              <p className="text-[#7A756D]">
                Lancez l'entretien vocal ou sélectionnez un sujet ci-dessous
                pour échanger avec {assistantName} au sujet de Nicolas Rogé et
                de la gamme Carest.
              </p>
            ) : (
              transcripts.map((item) => (
                <div key={item.id} className="animate-panel-in">
                  <span className="text-xs font-semibold text-[#1F362C]">
                    {item.speaker === "assistant" ? assistantName : "Vous"}
                  </span>
                  <p className="mt-0.5 text-[#1A1917]">{item.text}</p>
                </div>
              ))
            )}
            <div ref={transcriptEndRef} />
          </div>
        </div>
      </div>

      {/* Quick prompts & text fallback */}
      <div className="mt-5 border-t border-[#EFECE4] pt-4">
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSendPrompt(item.prompt)}
              className="transition-micro rounded-md border border-[#E4DFD5] bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#3A3733] hover:border-[#1F362C] hover:text-[#1F362C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F362C] whitespace-nowrap cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Poser une question écrite à Laurent…"
            aria-label="Poser une question écrite à Laurent"
            className="min-h-[40px] flex-1 rounded-lg border border-[#E4DFD5] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#1A1917] placeholder:text-[#8A847B] focus:border-[#1F362C] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Envoyer la question"
            className="transition-micro inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-[#1A1917] px-3 text-[#FAF8F3] hover:bg-[#1F362C] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F362C] cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
