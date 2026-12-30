import { GLOSSARY_TERMS } from "@exilo/shared";
import { GlossaryDirectory } from "@/components/GlossaryDirectory";

export default function GlossaryPage() {
  return <GlossaryDirectory terms={GLOSSARY_TERMS} />;
}
