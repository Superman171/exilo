export type ContentStatus = "implemented" | "in-progress" | "planned";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type LabMode = "guided" | "challenge" | "break-fix";

export interface CurriculumTopic {
  id: string;
  title: string;
  summary: string;
  lessonId?: string;
  labId?: string;
  status: ContentStatus;
}

export interface CurriculumModule {
  id: string;
  slug: string;
  number: string;
  title: string;
  domain: string;
  weight: string;
  description: string;
  status: ContentStatus;
  topics: CurriculumTopic[];
}

export interface CourseDefinition {
  id: string;
  slug: string;
  title: string;
  code: string;
  provider: string;
  description: string;
  estimatedHours: number;
  officialReferenceUrl: string;
  modules: CurriculumModule[];
}

export interface GenericDiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  tone?: "blue" | "cyan" | "emerald" | "amber" | "red" | "slate";
  badge?: string;
}

export interface GenericDiagramSpec {
  layerLabel: string;
  flowLabel?: string;
  nodes: GenericDiagramNode[];
  footerNote?: string;
}

export interface LessonStep {
  id: number;
  title: string;
  subtitle: string;
  explanation: string;
  keyTakeaway: string;
  highlight: string;
  cidrNote?: string;
  cliExample?: string;
  diagramState: {
    showVnet: boolean;
    vnetCidr?: string;
    showWebSubnet: boolean;
    webCidr?: string;
    showDbSubnet: boolean;
    dbCidr?: string;
    showCidrBreakdown: boolean;
    showNsg: boolean;
    nsgRuleLabel?: string;
    showTrafficAllowed: boolean;
    showTrafficDenied: boolean;
  };
  visualDiagram?: GenericDiagramSpec;
}

export interface KnowledgeCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonDefinition {
  id: string;
  slug: string;
  courseSlug: string;
  moduleSlug: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  difficulty: Difficulty;
  whyItMatters: string;
  realWorldScenario: string;
  commonMistakes: string[];
  relatedGlossaryIds: string[];
  labId?: string;
  steps: LessonStep[];
  knowledgeCheck: KnowledgeCheckQuestion[];
}

export interface LabTaskSpec {
  id: string;
  title: string;
  description: string;
  hint: string;
  points: number;
  ruleType:
    | "vnet-exists"
    | "subnet-exists"
    | "nsg-exists"
    | "nsg-allows-port"
    | "nsg-denies-port"
    | "no-subnet-overlap"
    | "vm-connected"
    | "traffic-allowed"
    | "traffic-denied";
  params: Record<string, string | number>;
}

export interface LabDefinition {
  id: string;
  slug: string;
  courseSlug: string;
  moduleSlug: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  defaultMode: LabMode;
  availableModes: LabMode[];
  presetId: "empty" | "production-vnet-start" | "broken-web-db" | "broken-shadowed-rdp" | "broken-exposed-db";
  objectives: string[];
  scenario: string;
  prerequisites: string[];
  solutionSummary: string;
  skills: string[];
  tasks: LabTaskSpec[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  acronym?: string;
  category: "Networking" | "Identity" | "Storage" | "Compute" | "Monitoring" | "Governance";
  definition: string;
  example?: string;
  relatedModuleSlug: string;
}

export interface UserActivityState {
  completedLessons: Record<string, { completedAt: string; score?: number }>;
  completedTopics?: Record<string, { completedAt: string }>;
  lessonCurrentStep: Record<string, number>;
  completedLabs: Record<
    string,
    {
      completedAt: string;
      score: number;
      maxScore: number;
      passed: boolean;
      mode: LabMode;
      hintsUsed: number;
    }
  >;
  profile: {
    displayName: string;
    username: string;
    headline: string;
    linkedInUrl?: string;
  };
}
