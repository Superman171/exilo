"use client";

import { useParams } from "next/navigation";
import { PortfolioSection } from "@/components/PortfolioSection";

export default function PortfolioPage() {
  const params = useParams<{ username: string }>();
  return <PortfolioSection usernameOverride={params.username} />;
}
