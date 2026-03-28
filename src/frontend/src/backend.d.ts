import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Type__1 {
    name: string;
    frequencies: Array<number>;
}
export interface Type {
    xp: bigint;
    bestStreak: bigint;
    totalSessions: bigint;
    currentStreak: bigint;
}
export interface backendInterface {
    addTuning(name: string, frequencies: Array<number>): Promise<void>;
    deleteTuning(name: string): Promise<void>;
    getStats(): Promise<Type>;
    listFavoriteChords(): Promise<Array<string>>;
    listTunings(): Promise<Array<Type__1>>;
    removeFavoriteChord(chord: string): Promise<void>;
    saveFavoriteChord(chord: string): Promise<void>;
    updateStats(newStats: Type): Promise<void>;
}
