"use client";

import { create } from "zustand";

type State = {
  // selección por cliente (ids de client_files)
  selectedByClient: Record<number, Set<string>>;
};

type Actions = {
  toggle: (clientId: number, fileId: string) => void;
  setMany: (clientId: number, fileIds: string[]) => void;
  clear: (clientId: number) => void;
  isSelected: (clientId: number, fileId: string) => boolean;
  getSelected: (clientId: number) => string[];
};

export const useAnalysisSelection = create<State & Actions>((set, get) => ({
  selectedByClient: {},
  toggle: (clientId, fileId) =>
    set((state) => {
      const cid = Number(clientId);
      const curr = new Set(state.selectedByClient[cid] ?? []);
      if (curr.has(fileId)) curr.delete(fileId);
      else curr.add(fileId);
      return { selectedByClient: { ...state.selectedByClient, [cid]: curr } };
    }),
  setMany: (clientId, fileIds) =>
    set((state) => {
      const cid = Number(clientId);
      return { selectedByClient: { ...state.selectedByClient, [cid]: new Set(fileIds) } };
    }),
  clear: (clientId) =>
    set((state) => {
      const cid = Number(clientId);
      const next = { ...state.selectedByClient };
      delete next[cid];
      return { selectedByClient: next };
    }),
  isSelected: (clientId, fileId) => {
    const cid = Number(clientId);
    const setFor = get().selectedByClient[cid];
    return !!setFor && setFor.has(fileId);
  },
  getSelected: (clientId) => {
    const cid = Number(clientId);
    const setFor = get().selectedByClient[cid];
    return setFor ? Array.from(setFor) : [];
  },
}));

