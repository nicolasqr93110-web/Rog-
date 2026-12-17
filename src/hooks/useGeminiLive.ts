import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "speaking"
  | "error";

export interface TranscriptEntry {
  id: string;
  speaker: "user" | "assistant";
  text: string;
}

export interface UiActionEvent {
  action: "focus_section" | "select_product" | "open_cv";
  target?: string;
}

interface UseGeminiLiveOptions {
  onUiAction?: (event: UiActionEvent) => void;
}

function float32ToBase64Pcm16(input: Float32Array): string {
  const buffer = new ArrayBuffer(input.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < input.length; i++) {
    const clamped = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const samples = new Float32Array(bytes.length / 2);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = view.getInt16(i * 2, true) / 32768;
  }
  return samples;
}

export function useGeminiLive({ onUiAction }: UseGeminiLiveOptions = {}) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [voiceName, setVoiceName] = useState<string>("Charon");
  const [assistantName, setAssistantName] = useState<string>("Laurent");
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef<boolean>(false);
  const micLevelRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const onUiActionRef = useRef(onUiAction);
  const pendingTextRef = useRef<string | null>(null);

  useEffect(() => {
    onUiActionRef.current = onUiAction;
  }, [onUiAction]);

  useEffect(() => {
    isMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  const stopOutputPlayback = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopOutputPlayback();

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    analyserRef.current = null;

    if (wsRef.current) {
      try {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: "stop" }));
        }
        wsRef.current.close();
      } catch {
        // Ignore close errors
      }
      wsRef.current = null;
    }
    micLevelRef.current = 0;
    setAudioLevel(0);
  }, [stopOutputPlayback]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const appendTranscript = useCallback(
    (speaker: "user" | "assistant", text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.speaker === speaker) {
          const separator =
            last.text.endsWith(" ") || cleaned.startsWith(" ") ? "" : " ";
          const updated = {
            ...last,
            text: `${last.text}${separator}${cleaned}`,
          };
          return [...prev.slice(0, -1), updated];
        }
        return [
          ...prev.slice(-14),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            speaker,
            text: cleaned,
          },
        ];
      });
    },
    []
  );

  const playAudioChunk = useCallback((base64Data: string) => {
    const ctx = outputCtxRef.current;
    const analyser = analyserRef.current;
    if (!ctx || !analyser) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const float32 = base64Pcm16ToFloat32(base64Data);
    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);

    const startAt = Math.max(ctx.currentTime, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.add(source);
    setStatus("speaking");

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setStatus((curr) => (curr === "speaking" ? "connected" : curr));
      }
    };
  }, []);

  const startMeterLoop = useCallback(() => {
    const tick = () => {
      let outputLevel = 0;
      const analyser = analyserRef.current;
      if (analyser && activeSourcesRef.current.size > 0) {
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const norm = (data[i] - 128) / 128;
          sum += norm * norm;
        }
        outputLevel = Math.min(1, Math.sqrt(sum / data.length) * 3.2);
      }
      const combined = Math.max(outputLevel, micLevelRef.current);
      setAudioLevel(combined);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startSession = useCallback(
    async (initialPrompt?: string) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        if (initialPrompt) {
          wsRef.current.send(
            JSON.stringify({ type: "text", text: initialPrompt })
          );
          appendTranscript("user", initialPrompt);
        }
        return;
      }

      cleanup();
      setErrorMessage(null);
      setStatus("connecting");
      pendingTextRef.current =
        initialPrompt ??
        "Bonjour Laurent, présentez-vous brièvement en français et accueillez notre interlocuteur pour lui faire découvrir Nicolas Rogé et les solutions Carest.";

      try {
        const inputCtx = new AudioContext({ sampleRate: 16000 });
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        await inputCtx.resume();
        await outputCtx.resume();

        const analyser = outputCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.connect(outputCtx.destination);

        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;
        analyserRef.current = analyser;
        nextStartTimeRef.current = outputCtx.currentTime;

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        streamRef.current = stream;

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live`);
        wsRef.current = ws;

        ws.onopen = () => {
          const source = inputCtx.createMediaStreamSource(stream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          const silentGain = inputCtx.createGain();
          silentGain.gain.value = 0;

          source.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(inputCtx.destination);
          processorRef.current = processor;

          processor.onaudioprocess = (event) => {
            if (ws.readyState !== WebSocket.OPEN || isMutedRef.current) {
              micLevelRef.current = 0;
              return;
            }
            const channelData = event.inputBuffer.getChannelData(0);
            let sum = 0;
            for (let i = 0; i < channelData.length; i++) {
              sum += channelData[i] * channelData[i];
            }
            micLevelRef.current = Math.min(
              1,
              Math.sqrt(sum / channelData.length) * 4.5
            );
            const encoded = float32ToBase64Pcm16(channelData);
            ws.send(JSON.stringify({ type: "audio", data: encoded }));
          };

          startMeterLoop();
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string) as {
              type?: string;
              data?: string;
              text?: string;
              message?: string;
              voiceName?: string;
              assistantName?: string;
              action?: UiActionEvent["action"];
              target?: string;
            };

            if (msg.type === "ready") {
              if (msg.voiceName) setVoiceName(msg.voiceName);
              if (msg.assistantName) setAssistantName(msg.assistantName);
              setStatus("connected");
              if (pendingTextRef.current && ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    type: "text",
                    text: pendingTextRef.current,
                  })
                );
                pendingTextRef.current = null;
              }
            } else if (msg.type === "audio" && msg.data) {
              playAudioChunk(msg.data);
            } else if (msg.type === "inputTranscript" && msg.text) {
              appendTranscript("user", msg.text);
            } else if (msg.type === "outputTranscript" && msg.text) {
              appendTranscript("assistant", msg.text);
            } else if (msg.type === "interrupted") {
              stopOutputPlayback();
              setStatus("connected");
            } else if (msg.type === "uiAction" && msg.action) {
              onUiActionRef.current?.({
                action: msg.action,
                target: msg.target,
              });
            } else if (msg.type === "error") {
              setErrorMessage(
                msg.message ?? "Une erreur de communication est survenue."
              );
              setStatus("error");
            } else if (msg.type === "closed") {
              setStatus((curr) => (curr === "error" ? curr : "idle"));
            }
          } catch {
            // Ignore unparseable messages
          }
        };

        ws.onerror = () => {
          setErrorMessage(
            "Impossible d'établir la liaison audio avec le serveur."
          );
          setStatus("error");
        };

        ws.onclose = () => {
          setStatus((curr) => (curr === "error" ? curr : "idle"));
        };
      } catch (err) {
        const message =
          err instanceof DOMException && err.name === "NotAllowedError"
            ? "L'accès au microphone a été refusé. Veuillez l'autoriser dans votre navigateur."
            : err instanceof Error
              ? err.message
              : "Impossible de démarrer l'assistant vocal.";
        setErrorMessage(message);
        setStatus("error");
        cleanup();
      }
    },
    [appendTranscript, cleanup, playAudioChunk, startMeterLoop, stopOutputPlayback]
  );

  const stopSession = useCallback(() => {
    cleanup();
    setStatus("idle");
  }, [cleanup]);

  const sendTextPrompt = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        appendTranscript("user", trimmed);
        wsRef.current.send(JSON.stringify({ type: "text", text: trimmed }));
      } else {
        appendTranscript("user", trimmed);
        await startSession(trimmed);
      }
    },
    [appendTranscript, startSession]
  );

  const toggleMute = useCallback(() => {
    setIsMicMuted((prev) => !prev);
  }, []);

  return {
    status,
    isMicMuted,
    errorMessage,
    voiceName,
    assistantName,
    transcripts,
    audioLevel,
    startSession,
    stopSession,
    sendTextPrompt,
    toggleMute,
  };
}
