import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { ConversationMeta } from "../types";

interface FiltersState {
  start: string | null;
  end: string | null;
  contact: string | null;
  dateMin: string | null;
  dateMax: string | null;
  conversations: ConversationMeta[];
  setStart: (v: string | null) => void;
  setEnd: (v: string | null) => void;
  setContact: (v: string | null) => void;
  setBounds: (min: string | null, max: string | null) => void;
  setConversations: (c: ConversationMeta[]) => void;
  reset: () => void;
}

const FiltersContext = createContext<FiltersState | null>(null);

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [contact, setContact] = useState<string | null>(null);
  const [dateMin, setDateMin] = useState<string | null>(null);
  const [dateMax, setDateMax] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationMeta[]>([]);

  const setBounds = (min: string | null, max: string | null) => {
    setDateMin(min);
    setDateMax(max);
  };

  const reset = () => {
    setStart(null);
    setEnd(null);
    setContact(null);
  };

  const value = useMemo(
    () => ({
      start,
      end,
      contact,
      dateMin,
      dateMax,
      conversations,
      setStart,
      setEnd,
      setContact,
      setBounds,
      setConversations,
      reset,
    }),
    [start, end, contact, dateMin, dateMax, conversations]
  );

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error("useFilters must be used within FiltersProvider");
  return ctx;
}
