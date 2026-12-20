import { LABS, LESSONS, type LabDefinition, type LessonDefinition } from "@skillforge/shared";
import {
  evaluateLab,
  getNsgs,
  getSubnets,
  getVms,
  getVNets,
  type SimulationState
} from "@skillforge/simulation-engine";

export type MentorHintLevel = 1 | 2 | 3;

export interface MentorContext {
  labId?: string;
  lessonId?: string;
  state?: SimulationState;
  hintLevel: MentorHintLevel;
  question?: string;
}

export interface MentorHintResponse {
  provider: "local-rule-based" | string;
  level: MentorHintLevel;
  title: string;
  message: string;
  focusResource?: string;
  suggestedAction?: string;
  remainingFailures?: number;
}

export interface MentorProvider {
  readonly id: string;
  getHint(ctx: MentorContext): Promise<MentorHintResponse>;
}

function buildLabHint(
  lab: LabDefinition,
  state: SimulationState,
  level: MentorHintLevel,
  question?: string
): MentorHintResponse {
  const evaluation = evaluateLab(state, lab);
  const failed = evaluation.tasks.filter((t) => !t.passed);
  const vnets = getVNets(state);
  const subnets = getSubnets(state);
  const nsgs = getNsgs(state);
  const vms = getVms(state);

  if (failed.length === 0) {
    return {
      provider: "local-rule-based",
      level,
      title: "Environment looks ready",
      message: `All ${evaluation.tasks.length} validation checks currently pass (${evaluation.score}/${evaluation.maxScore}). Run official validation to record this attempt.`,
      remainingFailures: 0
    };
  }

  const nextTaskResult = failed[0]!;
  const taskSpec = lab.tasks.find((t) => t.id === nextTaskResult.taskId);
  const summary = `Current state: ${vnets.length} VNet(s), ${subnets.length} subnet(s), ${nsgs.length} NSG(s), ${vms.length} VM(s).`;

  if (question && /overlap|cidr|usable/i.test(question)) {
    return {
      provider: "local-rule-based",
      level,
      title: "CIDR & subnet boundaries",
      message:
        level === 1
          ? "Every subnet inside a VNet must be a smaller, non-overlapping sub-range of the VNet's CIDR block. Remember Azure reserves 5 IPs per subnet."
          : level === 2
            ? `${summary} Check the CIDR prefix of each subnet inside the Explorer or Inspector to verify no two subnets share IP ranges.`
            : "Try non-overlapping /24 blocks inside 10.0.0.0/16 — for example 10.0.1.0/24 for web-subnet and 10.0.2.0/24 for db-subnet.",
      remainingFailures: failed.length
    };
  }

  if (level === 1) {
    return {
      provider: "local-rule-based",
      level: 1,
      title: `Conceptual hint · ${taskSpec?.title ?? "Next objective"}`,
      message: `Focus on ${nextTaskResult.title.toLowerCase()}. ${taskSpec?.description ?? nextTaskResult.explanation} (${failed.length} check(s) remaining.)`,
      remainingFailures: failed.length
    };
  }

  if (level === 2) {
    return {
      provider: "local-rule-based",
      level: 2,
      title: `Inspect configuration · ${taskSpec?.title ?? "Next objective"}`,
      message: `${summary} The failing check reports: "${nextTaskResult.explanation}". Open the relevant resource in the Explorer/Inspector or check the Topology canvas.`,
      focusResource: taskSpec?.params.name ? String(taskSpec.params.name) : taskSpec?.params.nsgName ? String(taskSpec.params.nsgName) : undefined,
      remainingFailures: failed.length
    };
  }

  return {
    provider: "local-rule-based",
    level: 3,
    title: `Suggested correction · ${taskSpec?.title ?? "Next objective"}`,
    message: taskSpec?.hint ?? nextTaskResult.explanation,
    focusResource: taskSpec?.params.name ? String(taskSpec.params.name) : taskSpec?.params.nsgName ? String(taskSpec.params.nsgName) : undefined,
    suggestedAction: taskSpec?.hint,
    remainingFailures: failed.length
  };
}

function buildLessonHint(lesson: LessonDefinition, level: MentorHintLevel): MentorHintResponse {
  if (level === 1) {
    return {
      provider: "local-rule-based",
      level: 1,
      title: `Why ${lesson.title} matters`,
      message: lesson.whyItMatters
    };
  }
  if (level === 2) {
    return {
      provider: "local-rule-based",
      level: 2,
      title: "Common mistake to watch for",
      message: lesson.commonMistakes[0] ?? lesson.realWorldScenario
    };
  }
  return {
    provider: "local-rule-based",
    level: 3,
    title: "Real-world engineering scenario",
    message: lesson.realWorldScenario
  };
}

export class LocalDeterministicMentorProvider implements MentorProvider {
  readonly id = "local-rule-based";

  async getHint(ctx: MentorContext): Promise<MentorHintResponse> {
    if (ctx.labId && ctx.state) {
      const lab = LABS.find((l) => l.id === ctx.labId);
      if (lab) {
        return buildLabHint(lab, ctx.state, ctx.hintLevel, ctx.question);
      }
    }

    if (ctx.lessonId) {
      const lesson = LESSONS.find((l) => l.id === ctx.lessonId);
      if (lesson) {
        return buildLessonHint(lesson, ctx.hintLevel);
      }
    }

    return {
      provider: this.id,
      level: ctx.hintLevel,
      title: "Mentor context",
      message: "Open an active lab or lesson to receive environment-aware hints. Use Level 1 for concepts, Level 2 to locate the misconfigured resource, and Level 3 for a concrete next step."
    };
  }
}

export function getMentorProvider(): MentorProvider {
  // Provider abstraction hook: swap in an LLM provider here when AI_MENTOR_PROVIDER + API key are configured.
  return new LocalDeterministicMentorProvider();
}
