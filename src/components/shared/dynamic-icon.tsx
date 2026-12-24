"use client";

import {
  Globe,
  Smartphone,
  Code2,
  BrainCircuit,
  Layers,
  BarChart3,
  Cloud,
  PlugZap,
  Palette,
  Compass,
  Cpu,
  ShieldCheck,
  Database,
  Workflow,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Globe,
  Smartphone,
  Code2,
  BrainCircuit,
  Layers,
  BarChart3,
  Cloud,
  PlugZap,
  Palette,
  Compass,
  Cpu,
  ShieldCheck,
  Database,
  Workflow,
};

export function DynamicIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Globe;
  return <Icon className={className} aria-hidden="true" />;
}
