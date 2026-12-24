"use client";
import { MEMORIES, type MemoryPolaroid } from "@/lib/memoryDefaults";

export type Memory = MemoryPolaroid & {
  slot: string;
  source?: "photobooth";
  createdAt?: string;
  dreamId?: string;
};
export function useMemories(photos: Record<string, string>): Memory[] {
  const defaults = MEMORIES.map((item, index) => ({ ...item, slot: `gallery-${index + 1}` }));
  const edits = Object.entries(photos).filter(([slot]) => slot.startsWith("memory-data-")).flatMap(([, value]) => {
    try {
      const item = JSON.parse(value);
      return item && typeof item.slot === "string" && typeof item.caption === "string" ? [item] : [];
    } catch { return []; }
  });
  const merged = defaults.map(item => ({ ...item, ...edits.find(edit => edit.slot === item.slot) }));
  return [...merged, ...edits.filter(item => !defaults.some(original => original.slot === item.slot))].filter(item => !item.hidden);
}
