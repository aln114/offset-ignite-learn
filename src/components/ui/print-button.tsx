"use client";

import { primaryButton } from "./button";

export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className={primaryButton}>Print or save as PDF</button>;
}
