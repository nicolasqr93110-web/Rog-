import { useEffect } from "react";
import { Download, X } from "lucide-react";
import { NICOLAS_PROFILE } from "../data/profile";

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CvModal({ isOpen, onClose }: CvModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1917]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-panel-in flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4DFD5] bg-[#FAF8F3]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E4DFD5] bg-[#FFFFFF] px-6 py-4">
          <div>
            <h2
              id="cv-modal-title"
              className="text-base font-semibold text-[#1A1917]"
            >
              Curriculum Vitae — {NICOLAS_PROFILE.fullName}
            </h2>
            <p className="text-xs text-[#5C5852]">
              Master 1 Management Conseil & Stratégie · INSEEC MSC Paris
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={NICOLAS_PROFILE.cvPath}
              download="CV_Nicolas_Roge.pdf"
              className="transition-micro inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1F362C] px-4 py-2 text-xs font-medium text-[#FAF8F3] hover:bg-[#162820] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Télécharger le PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer l'aperçu du CV"
              className="transition-micro inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#FAF8F3] text-[#1A1917] hover:bg-[#EFEBE2] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#F4F0E8] p-3 sm:p-4">
          <iframe
            src={NICOLAS_PROFILE.cvPath}
            title="CV de Nicolas Rogé"
            className="h-full w-full rounded-xl border border-[#E4DFD5] bg-white"
          />
        </div>
      </div>
    </div>
  );
}
