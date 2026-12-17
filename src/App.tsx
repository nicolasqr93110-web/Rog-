import React, { useCallback, useState } from "react";
import { ArrowUpRight, FileText, Mail, MapPin, Phone, Volume2 } from "lucide-react";
import { CvModal } from "./components/CvModal";
import { VoiceStudio } from "./components/VoiceStudio";
import {
  CAREST_PRODUCTS,
  EDUCATION,
  EXPERIENCES,
  NICOLAS_PROFILE,
  type CarestProductId,
} from "./data/profile";
import { useGeminiLive, type UiActionEvent } from "./hooks/useGeminiLive";

function CarestDiagram({ productId }: { productId: CarestProductId }) {
  if (productId === "pilotage") {
    return (
      <svg
        viewBox="0 0 320 220"
        className="h-full w-full text-[#1F362C]"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="20"
          y="24"
          width="280"
          height="172"
          rx="12"
          stroke="currentColor"
          strokeOpacity="0.22"
        />
        <line
          x1="20"
          y1="64"
          x2="300"
          y2="64"
          stroke="currentColor"
          strokeOpacity="0.16"
        />
        <rect
          x="40"
          y="88"
          width="54"
          height="84"
          rx="6"
          fill="currentColor"
          fillOpacity="0.08"
          stroke="currentColor"
          strokeOpacity="0.28"
        />
        <rect
          x="108"
          y="108"
          width="54"
          height="64"
          rx="6"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <rect
          x="176"
          y="80"
          width="104"
          height="92"
          rx="8"
          stroke="currentColor"
          strokeOpacity="0.28"
        />
        <path
          d="M192 146 L214 126 L236 134 L264 102"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="264" cy="102" r="4" fill="currentColor" />
      </svg>
    );
  }
  if (productId === "conformite") {
    return (
      <svg
        viewBox="0 0 320 220"
        className="h-full w-full text-[#1F362C]"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="160"
          cy="110"
          r="76"
          stroke="currentColor"
          strokeOpacity="0.18"
        />
        <circle
          cx="160"
          cy="110"
          r="48"
          stroke="currentColor"
          strokeOpacity="0.34"
          strokeDasharray="4 4"
        />
        <path
          d="M140 112 L154 126 L184 94"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="44"
          y1="110"
          x2="84"
          y2="110"
          stroke="currentColor"
          strokeOpacity="0.25"
        />
        <line
          x1="236"
          y1="110"
          x2="276"
          y2="110"
          stroke="currentColor"
          strokeOpacity="0.25"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 320 220"
      className="h-full w-full text-[#1F362C]"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M44 166 C94 166, 114 96, 160 96 C206 96, 224 52, 276 52"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <line
        x1="44"
        y1="176"
        x2="276"
        y2="176"
        stroke="currentColor"
        strokeOpacity="0.2"
      />
      <circle
        cx="160"
        cy="96"
        r="6"
        fill="#FAF8F3"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="276" cy="52" r="5" fill="currentColor" />
    </svg>
  );
}

export default function App() {
  const [selectedProductId, setSelectedProductId] =
    useState<CarestProductId>("pilotage");
  const [isCvOpen, setIsCvOpen] = useState(false);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState<
    "idle" | "error" | "sent"
  >("idle");
  const [contactFeedback, setContactFeedback] = useState("");

  const handleUiAction = useCallback((event: UiActionEvent) => {
    if (event.action === "focus_section" && event.target) {
      const el = document.getElementById(event.target);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (event.action === "select_product" && event.target) {
      if (
        event.target === "pilotage" ||
        event.target === "conformite" ||
        event.target === "strategie"
      ) {
        setSelectedProductId(event.target);
        document
          .getElementById("carest")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (event.action === "open_cv") {
      setIsCvOpen(true);
    }
  }, []);

  const {
    status,
    isMicMuted,
    errorMessage,
    assistantName,
    transcripts,
    audioLevel,
    startSession,
    stopSession,
    sendTextPrompt,
    toggleMute,
  } = useGeminiLive({ onUiAction: handleUiAction });

  const activeProduct =
    CAREST_PRODUCTS.find((p) => p.id === selectedProductId) ??
    CAREST_PRODUCTS[0];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contactName.trim() || !emailPattern.test(contactEmail.trim()) || !contactMessage.trim()) {
      setContactStatus("error");
      setContactFeedback(
        "Merci de renseigner votre nom, une adresse e-mail valide et votre message."
      );
      return;
    }
    setContactStatus("sent");
    setContactFeedback(
      "Votre message est prêt à être transmis directement à Nicolas Rogé."
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#1A1917]">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-[#FAF8F3]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#hero"
            className="font-serif text-2xl font-semibold tracking-tight text-[#1A1917] whitespace-nowrap shrink-0"
          >
            Carest
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5852]"
          >
            <a
              href="#hero"
              className="transition-micro hover:text-[#1A1917] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Assistant
            </a>
            <a
              href="#carest"
              className="transition-micro hover:text-[#1A1917] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Solutions Carest
            </a>
            <a
              href="#parcours"
              className="transition-micro hover:text-[#1A1917] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Parcours
            </a>
            <a
              href="#contact"
              className="transition-micro hover:text-[#1A1917] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCvOpen(true)}
              className="transition-micro inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D8D1C5] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1A1917] hover:border-[#1F362C] hover:text-[#1F362C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F362C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span>Consulter le CV</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6">
        {/* Hero Split */}
        <section id="hero" className="py-12 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5C5852]">
                  <span>{NICOLAS_PROFILE.fullName}</span>
                  <span aria-hidden="true">·</span>
                  <span>INSEEC MSC Paris</span>
                  <span aria-hidden="true">·</span>
                  <span>Alternance 24 mois</span>
                </div>

                <h1 className="mt-5 text-[clamp(2.25rem,3.8vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-[#1A1917]">
                  {NICOLAS_PROFILE.headline}
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-[#5C5852]">
                  {NICOLAS_PROFILE.summary}
                </p>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#3A3733]">
                  Échangez de vive voix avec{" "}
                  <span className="font-semibold text-[#1A1917]">
                    {assistantName}
                  </span>
                  , notre assistant vocal dédié, pour explorer le parcours
                  opérationnel de Nicolas Rogé et l'architecture des produits{" "}
                  <span className="font-serif italic text-base font-semibold text-[#1F362C]">
                    carest
                  </span>
                  .
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-5 border-t border-[#E4DFD5] pt-6">
                <a
                  href="#carest"
                  className="transition-micro inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#1F362C] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  <span>Découvrir la gamme Carest</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#parcours"
                  className="transition-micro inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#5C5852] hover:text-[#1A1917] whitespace-nowrap"
                >
                  <span>Voir le parcours détaillé</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <VoiceStudio
                status={status}
                isMicMuted={isMicMuted}
                errorMessage={errorMessage}
                assistantName={assistantName}
                transcripts={transcripts}
                audioLevel={audioLevel}
                onStart={() => startSession()}
                onStop={stopSession}
                onToggleMute={toggleMute}
                onSendPrompt={sendTextPrompt}
              />
            </div>
          </div>

          {/* Full-width key-facts strip below the hero split */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-[#E4DFD5] rounded-2xl border border-[#E4DFD5] bg-[#F4F0E8]/60 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="p-6">
              <p className="font-mono text-lg font-medium text-[#1A1917] tabular-nums">
                22 ans
              </p>
              <p className="mt-1 text-xs text-[#5C5852]">
                Rosny-sous-Bois (93) · Île-de-France
              </p>
            </div>
            <div className="p-6">
              <p className="font-mono text-lg font-medium text-[#1A1917] tabular-nums">
                24 mois
              </p>
              <p className="mt-1 text-xs text-[#5C5852]">
                Alternance Master 1 · Disponible de suite
              </p>
            </div>
            <div className="p-6">
              <p className="font-mono text-lg font-medium text-[#1A1917] tabular-nums">
                2022 — 2026
              </p>
              <p className="mt-1 text-xs text-[#5C5852]">
                Exploitation, SAV national & conseil
              </p>
            </div>
            <div className="p-6">
              <p className="font-mono text-lg font-medium text-[#1A1917] tabular-nums">
                Permis B & A2
              </p>
              <p className="mt-1 text-xs text-[#5C5852]">
                Véhiculé · Interventions terrain & sites
              </p>
            </div>
          </div>
        </section>

        {/* Section 01: Produits Carest */}
        <section
          id="carest"
          className="border-t border-[#E4DFD5] py-16 lg:py-20"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium text-[#5C5852]">
                01. L'écosystème Carest
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1A1917] sm:text-3xl">
                Des solutions structurées pour l'exploitation et la croissance.
              </h2>
            </div>

            {/* Interactive segmented selector */}
            <div
              role="tablist"
              aria-label="Sélectionner un produit Carest"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E4DFD5] bg-[#F4F0E8] p-1"
            >
              {CAREST_PRODUCTS.map((product) => {
                const selected = product.id === activeProduct.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedProductId(product.id)}
                    className={`transition-micro rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? "bg-[#FFFFFF] text-[#1A1917] shadow-xs"
                        : "text-[#5C5852] hover:text-[#1A1917]"
                    }`}
                  >
                    {product.index}. {product.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={activeProduct.id}
            className="animate-panel-in mt-10 grid grid-cols-1 items-stretch gap-8 rounded-2xl border border-[#E4DFD5] bg-[#FFFFFF] p-6 sm:p-10 lg:grid-cols-12"
          >
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#5C5852]">
                  <span className="font-mono tabular-nums">
                    {activeProduct.index}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>{activeProduct.subtitle}</span>
                </div>

                <h3 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#1A1917]">
                  {activeProduct.name}
                </h3>

                <p className="mt-4 text-base leading-relaxed text-[#5C5852]">
                  {activeProduct.summary}
                </p>

                <ul className="mt-6 space-y-3 border-t border-[#EFECE4] pt-6">
                  {activeProduct.pillars.map((pillar) => (
                    <li
                      key={pillar}
                      className="flex items-start gap-3 text-sm text-[#1A1917]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-4 shrink-0 bg-[#1F362C]"
                      />
                      <span>{pillar}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFECE4] pt-6">
                <p className="max-w-md text-xs leading-relaxed text-[#5C5852]">
                  {activeProduct.application}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    sendTextPrompt(
                      `Laurent, détaillez-moi concrètement comment fonctionne ${activeProduct.name} et ses bénéfices pour une entreprise.`
                    )
                  }
                  className="transition-micro inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1F362C] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#162820] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Écouter l'analyse de {assistantName}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl bg-[#F7F4EC] p-6 lg:col-span-5">
              <div className="flex items-center justify-between text-xs text-[#5C5852]">
                <span>Architecture Carest</span>
                <span className="font-mono tabular-nums">
                  Module {activeProduct.index}
                </span>
              </div>
              <div className="my-4 h-44 w-full">
                <CarestDiagram productId={activeProduct.id} />
              </div>
              <p className="text-xs leading-relaxed text-[#5C5852]">
                Développé par Nicolas Rogé à partir d'opérations réelles en
                gestion de site, coordination technique et conseil stratégique.
              </p>
            </div>
          </div>
        </section>

        {/* Section 02: Parcours & Formation de Nicolas Rogé */}
        <section
          id="parcours"
          className="border-t border-[#E4DFD5] py-16 lg:py-20"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#5C5852]">
                02. Profil & Expériences
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1A1917] sm:text-3xl">
                Un parcours ancré dans le terrain, le SAV et la stratégie.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsCvOpen(true)}
              className="transition-micro inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#1F362C] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              <span>Ouvrir le CV complet (PDF)</span>
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Experiences column */}
            <div className="divide-y divide-[#E4DFD5] lg:col-span-7">
              {EXPERIENCES.map((exp) => (
                <article
                  key={`${exp.company}-${exp.period}`}
                  className="py-7 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#1A1917]">
                      {exp.role}
                    </h3>
                    <span className="font-mono text-xs text-[#5C5852] tabular-nums">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#1F362C]">
                    {exp.company}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#5C5852]">
                    {exp.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#5C5852]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Education & Competencies column */}
            <div className="space-y-8 lg:col-span-5">
              <div className="rounded-2xl border border-[#E4DFD5] bg-[#FFFFFF] p-6 sm:p-8">
                <h3 className="text-base font-semibold text-[#1A1917]">
                  Formation académique
                </h3>
                <div className="mt-5 divide-y divide-[#EFECE4]">
                  {EDUCATION.map((edu) => (
                    <div key={edu.degree} className="py-4 first:pt-0 last:pb-0">
                      <p className="font-mono text-xs text-[#5C5852] tabular-nums">
                        {edu.period}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#1A1917]">
                        {edu.degree}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5C5852]">
                        {edu.school}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E4DFD5] bg-[#F4F0E8]/70 p-6 sm:p-8">
                <h3 className="text-base font-semibold text-[#1A1917]">
                  Compétences & Savoir-être
                </h3>
                <ul className="mt-4 space-y-2 text-sm text-[#3A3733]">
                  {NICOLAS_PROFILE.keySkills.map((skill) => (
                    <li key={skill} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-3 shrink-0 bg-[#1F362C]"
                      />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-[#E4DFD5] pt-5">
                  <p className="text-xs font-medium text-[#5C5852]">
                    Qualités personnelles
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#1A1917]">
                    {NICOLAS_PROFILE.softSkills.join(" · ")}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E4DFD5] pt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#5C5852]">
                  {NICOLAS_PROFILE.languages.map((lang) => (
                    <span key={lang.label}>
                      <strong className="font-medium text-[#1A1917]">
                        {lang.label}
                      </strong>{" "}
                      — {lang.level}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: Contact & Alternance */}
        <section
          id="contact"
          className="border-t border-[#E4DFD5] py-16 lg:py-20"
        >
          <div className="grid grid-cols-1 gap-10 rounded-2xl border border-[#E4DFD5] bg-[#FFFFFF] p-6 sm:p-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-[#5C5852]">
                  03. Prise de contact
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1A1917]">
                  Échanger avec Nicolas Rogé
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#5C5852]">
                  Disponible immédiatement pour une alternance de 24 mois en
                  Management, Conseil & Stratégie, ou pour présenter les
                  solutions Carest au sein de votre organisation.
                </p>
              </div>

              <div className="mt-8 space-y-4 border-t border-[#EFECE4] pt-6 text-sm">
                <a
                  href={`tel:${NICOLAS_PROFILE.phone.replace(/\s+/g, "")}`}
                  className="transition-micro flex items-center gap-3 text-[#1A1917] hover:text-[#1F362C]"
                >
                  <Phone className="h-4 w-4 text-[#1F362C]" />
                  <span className="font-mono tabular-nums">
                    {NICOLAS_PROFILE.phone}
                  </span>
                </a>
                <a
                  href={`mailto:${NICOLAS_PROFILE.email}`}
                  className="transition-micro flex items-center gap-3 text-[#1A1917] hover:text-[#1F362C]"
                >
                  <Mail className="h-4 w-4 text-[#1F362C]" />
                  <span>{NICOLAS_PROFILE.email}</span>
                </a>
                <div className="flex items-center gap-3 text-[#5C5852]">
                  <MapPin className="h-4 w-4 text-[#1F362C]" />
                  <span>
                    {NICOLAS_PROFILE.location} · {NICOLAS_PROFILE.mobility}
                  </span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="space-y-4 lg:col-span-7"
              noValidate
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#5C5852]"
                  >
                    Nom ou entreprise
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Ex. Camille Bernard — Direction"
                    className="mt-1.5 w-full rounded-lg border border-[#E4DFD5] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#1A1917] placeholder:text-[#8A847B] focus:border-[#1F362C] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[#5C5852]"
                  >
                    Adresse e-mail
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="prenom.nom@entreprise.fr"
                    className="mt-1.5 w-full rounded-lg border border-[#E4DFD5] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#1A1917] placeholder:text-[#8A847B] focus:border-[#1F362C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#5C5852]"
                >
                  Objet de votre message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Proposition d'entretien d'alternance ou demande de présentation Carest…"
                  className="mt-1.5 w-full rounded-lg border border-[#E4DFD5] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#1A1917] placeholder:text-[#8A847B] focus:border-[#1F362C] focus:outline-none"
                />
              </div>

              {contactStatus !== "idle" && (
                <div
                  role="status"
                  className={`rounded-lg border px-4 py-3 text-xs ${
                    contactStatus === "error"
                      ? "border-[#D8B4A6] bg-[#FDF6F3] text-[#6E2C1B]"
                      : "border-[#C5D3CA] bg-[#F2F6F3] text-[#1F362C]"
                  }`}
                >
                  <p>{contactFeedback}</p>
                  {contactStatus === "sent" && (
                    <a
                      href={`mailto:${NICOLAS_PROFILE.email}?subject=${encodeURIComponent(
                        `Contact Carest / Alternance — ${contactName}`
                      )}&body=${encodeURIComponent(
                        `${contactMessage}\n\nDe : ${contactName} (${contactEmail})`
                      )}`}
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
                    >
                      <span>Ouvrir dans votre messagerie</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="text-xs text-[#7A756D]">
                  Réponse directe sous 24 heures ouvrées.
                </span>
                <button
                  type="submit"
                  className="transition-micro inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1F362C] px-6 py-2.5 text-sm font-medium text-[#FAF8F3] hover:bg-[#162820] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F362C] whitespace-nowrap cursor-pointer"
                >
                  Préparer le message
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E4DFD5] bg-[#FAF8F3] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 text-xs text-[#5C5852] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="font-serif text-base font-semibold text-[#1A1917]">
              Carest
            </span>
            <span aria-hidden="true">·</span>
            <span>{NICOLAS_PROFILE.fullName}</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#hero" className="hover:text-[#1A1917] transition-micro">
              Assistant vocal {assistantName}
            </a>
            <a href="#carest" className="hover:text-[#1A1917] transition-micro">
              Solutions Carest
            </a>
            <a
              href={NICOLAS_PROFILE.cvPath}
              download="CV_Nicolas_Roge.pdf"
              className="hover:text-[#1A1917] transition-micro"
            >
              Télécharger le CV
            </a>
          </div>
        </div>
      </footer>

      <CvModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />
    </div>
  );
}
