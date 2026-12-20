import { PrismaClient } from "@prisma/client";
import { AZ104_COURSE, LABS, LESSONS } from "@skillforge/shared";

const prisma = new PrismaClient();

async function main() {
  const course = await prisma.course.upsert({
    where: { slug: AZ104_COURSE.slug },
    update: {
      title: AZ104_COURSE.title,
      description: AZ104_COURSE.description,
      provider: AZ104_COURSE.provider,
      status: "interactive"
    },
    create: {
      slug: AZ104_COURSE.slug,
      title: AZ104_COURSE.title,
      description: AZ104_COURSE.description,
      provider: AZ104_COURSE.provider,
      status: "interactive"
    }
  });

  const moduleMap = new Map<string, string>();
  for (const [idx, mod] of AZ104_COURSE.modules.entries()) {
    const row = await prisma.module.upsert({
      where: {
        courseId_slug: {
          courseId: course.id,
          slug: mod.slug
        }
      },
      update: {
        orderIndex: idx,
        title: mod.title,
        domain: mod.domain,
        status: mod.status
      },
      create: {
        courseId: course.id,
        slug: mod.slug,
        orderIndex: idx,
        title: mod.title,
        domain: mod.domain,
        status: mod.status
      }
    });
    moduleMap.set(mod.slug, row.id);
  }

  for (const [idx, lesson] of LESSONS.entries()) {
    const moduleId = moduleMap.get(lesson.moduleSlug);
    if (!moduleId) continue;
    await prisma.lesson.upsert({
      where: { slug: lesson.id },
      update: {
        moduleId,
        orderIndex: idx,
        title: lesson.title,
        estimatedMinutes: lesson.estimatedMinutes,
        status: "interactive"
      },
      create: {
        moduleId,
        slug: lesson.id,
        orderIndex: idx,
        title: lesson.title,
        estimatedMinutes: lesson.estimatedMinutes,
        status: "interactive"
      }
    });
  }

  for (const lab of LABS) {
    await prisma.labDefinition.upsert({
      where: { slug: lab.id },
      update: {
        courseId: course.id,
        moduleSlug: lab.moduleSlug,
        title: lab.title,
        difficulty: lab.difficulty,
        mode: lab.defaultMode,
        estimatedMinutes: lab.estimatedMinutes,
        initialStateJson: { presetId: lab.presetId },
        rulesJson: { tasks: lab.tasks }
      },
      create: {
        slug: lab.id,
        courseId: course.id,
        moduleSlug: lab.moduleSlug,
        title: lab.title,
        difficulty: lab.difficulty,
        mode: lab.defaultMode,
        estimatedMinutes: lab.estimatedMinutes,
        initialStateJson: { presetId: lab.presetId },
        rulesJson: { tasks: lab.tasks }
      }
    });
  }

  console.log(`Seeded course "${course.slug}", ${moduleMap.size} modules, ${LESSONS.length} lessons, ${LABS.length} labs.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
