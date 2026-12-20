import { notFound } from "next/navigation";
import { LESSONS } from "@skillforge/shared";
import { VNetLessonPlayer } from "@/components/VNetLessonPlayer";

export default async function LessonPage({
  params
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = LESSONS.find((l) => l.id === lessonId);
  if (!lesson) notFound();
  return <VNetLessonPlayer lesson={lesson} />;
}
