import { openStore } from "@dxb-foundation/store";

export type Version = { files: string; hash: string };
export type Entry = { path: string; why: string };
export type Answer = Version | { refused: readonly Entry[]; more: number };
export type Store = {
  take(room: string, place: string): Promise<Answer>;
  layOut(files: string, hash: string, into: string): Promise<unknown>;
};

export const open: (root: string) => Promise<Store> = openStore;
