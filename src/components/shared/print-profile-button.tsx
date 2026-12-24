"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintProfileButton() {
  return (
    <Button variant="outline" onClick={() => window.print()}>
      <Printer className="h-4 w-4" aria-hidden="true" />
      Print / Save as PDF
    </Button>
  );
}
