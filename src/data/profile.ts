export type CarestProductId = "pilotage" | "conformite" | "strategie";

export interface CarestProduct {
  id: CarestProductId;
  index: string;
  name: string;
  subtitle: string;
  summary: string;
  pillars: string[];
  application: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location?: string;
  highlights: string[];
}

export interface EducationItem {
  period: string;
  degree: string;
  school: string;
}

export const NICOLAS_PROFILE = {
  fullName: "Nicolas Rogé",
  age: 22,
  location: "93110 Rosny-sous-Bois",
  mobility: "Permis B · Permis A2 véhiculé",
  phone: "07 83 45 03 21",
  email: "nicolasqr93110@gmail.com",
  cvPath: "/assets/aistudio/CV___Nicolas_Rog__FS_80593344.pdf",
  headline:
    "Management opérationnel, stratégie d'exploitation & solutions Carest.",
  currentStatus:
    "Étudiant en Master 1 Management Conseil & Stratégie à l'INSEEC MSC Paris · À la recherche d'une alternance de 24 mois, disponible immédiatement.",
  summary:
    "Solide expérience dans la négociation, la gestion de projets et le développement d'affaires sur site. Habitué à encadrer des équipes à distance comme sur le terrain tout en menant des opérations techniques, je structure les services pour améliorer durablement la performance et la satisfaction client.",
  keySkills: [
    "Management & coordination d'équipes terrain et à distance",
    "Responsable de site, gestion RH et recrutement opérationnel",
    "Service après-vente (SAV), planification nationale & visites techniques",
    "Vente, prospection B2B et négociation à distance et sur site",
    "Gestion du chiffre d'affaires, productivité et suivi des KPI",
    "Audit énergétique (Thermicien) & contrôle de conformité",
  ],
  softSkills: [
    "Autonome",
    "Polyvalent",
    "Actif",
    "Excellente relation client",
    "Capacité d'écoute",
    "Créatif",
    "Communication réseaux sociaux",
  ],
  languages: [
    { label: "Français", level: "Langue maternelle" },
    { label: "Anglais", level: "Niveau A2" },
  ],
  interests: ["Sport", "Entrepreneuriat", "Nouvelles technologies", "Voyage"],
};

export const CAREST_PRODUCTS: CarestProduct[] = [
  {
    id: "pilotage",
    index: "01",
    name: "Carest Pilotage",
    subtitle: "Gouvernance d'exploitation & suivi des KPI",
    summary:
      "Conçu à partir de l'expérience terrain en responsabilité de site, Carest Pilotage structure le contrôle qualité des prestations, l'optimisation coûts/productivité et le pilotage rigoureux du chiffre d'affaires.",
    pillars: [
      "Tableaux de bord KPI et suivi de la satisfaction client",
      "Coordination des équipes multi-sites et gestion administrative RH",
      "Respect des normes contractuelles et sécurité des agents",
    ],
    application:
      "Déployé pour les directions d'exploitation cherchant une visibilité directe sur la performance terrain.",
  },
  {
    id: "conformite",
    index: "02",
    name: "Carest Conformité & SAV",
    subtitle: "Orchestration technique & audits avant/après travaux",
    summary:
      "Une méthodologie complète dédiée aux équipes d'intervention nationales : planification des techniciens, visites techniques, contrôles de conformité thermique et commercialisation de contrats d'entretien.",
    pillars: [
      "Planification des tournées et interventions SAV sur le territoire national",
      "Protocoles de visites techniques avant et après travaux",
      "Audit énergétique et contrôle de conformité réglementaire",
    ],
    application:
      "Pensé pour les directions techniques, thermiciens et services après-vente exigeants.",
  },
  {
    id: "strategie",
    index: "03",
    name: "Carest Stratégie",
    subtitle: "Développement commercial & structuration d'organisations",
    summary:
      "Issu de l'activité de conseil indépendant et du management commercial, Carest Stratégie accompagne l'ouverture de nouvelles opportunités d'affaires, la négociation terrain et l'alignement fournisseurs-clients.",
    pillars: [
      "Prospection commerciale terrain et sédentaire orientée résultats",
      "Structuration des opérations internes et externes (fournisseurs, clients)",
      "Pilotage de projets stratégiques et développement de portefeuilles",
    ],
    application:
      "Adapté aux PME et directions générales souhaitant accélérer leur croissance commerciale.",
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: "Sept. 2025 — Présent",
    role: "Responsable d'exploitation / Responsable de site",
    company: "GSF Paris",
    highlights: [
      "Management d'équipe et contrôle qualité des prestations",
      "Gestion administrative RH et terrain (recrutement)",
      "Suivi de la satisfaction client et développement d'opportunités",
      "Application des normes contractuelles et sécurité des agents",
    ],
  },
  {
    period: "Déc. 2024 — Mars 2025",
    role: "Assistant direction SAV",
    company: "ISOCOP",
    highlights: [
      "Planification et gestion du planning d'une équipe de techniciens terrain",
      "Prospection commerciale et vente de contrats d'entretien",
    ],
  },
  {
    period: "2023 — Présent",
    role: "Consultant en stratégie et gestion d'organisations",
    company: "Auto-entrepreneur",
    highlights: [
      "Développement commercial, marketing et recherche de nouvelles opportunités",
      "Gestion des opérations internes et externes (fournisseurs, clients, employés)",
    ],
  },
  {
    period: "2022 — 2024",
    role: "Coordinateur opérationnel / Manager Commercial",
    company: "Profire Groupe",
    highlights: [
      "Mise en place d'outils d'optimisation productivité et coûts",
      "Coordination d'une équipe technique de 2 à 6 personnes",
      "Projets exceptionnels confiés par la direction et planification SAV nationale",
      "Commercial terrain et sédentaire, visites techniques avant/après travaux",
      "Audit énergétique (Thermicien) et contrôle de conformité",
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    period: "2025 — Présent",
    degree: "Master 1 Management Conseil & Stratégie",
    school: "INSEEC MSC Paris",
  },
  {
    period: "2024 — 2025",
    degree: "Licence Chargé de Gestion et Management",
    school: "INSEEC Paris",
  },
  {
    period: "2022 — 2024",
    degree: "BTS Négociation Digitalisation Relation Client",
    school: "Institut F2i Vincennes",
  },
];

export const SUGGESTED_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: "Présenter Nicolas Rogé",
    prompt:
      "Laurent, présentez-moi synthétiquement le profil de Nicolas Rogé et son poste recherché.",
  },
  {
    label: "Découvrir les produits Carest",
    prompt:
      "Pouvez-vous me présenter les trois solutions Carest et leur valeur ajoutée ?",
  },
  {
    label: "Parcours chez Profire & GSF",
    prompt:
      "Quelles sont les réalisations marquantes de Nicolas chez GSF Paris et Profire Groupe ?",
  },
  {
    label: "Disponibilité alternance",
    prompt:
      "Quelles sont les modalités de recherche d'alternance et les coordonnées de Nicolas ?",
  },
];
