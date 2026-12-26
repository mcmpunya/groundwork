import { asyncJs } from "./async-js";
import { tsGenerics } from "./ts-generics";
import { stateMachines } from "./state-machines";
import type { Series } from "./types";

export * from "./types";

/** All series, display order: featured first, then by publication recency. */
export const allSeries: Series[] = [asyncJs, tsGenerics, stateMachines];
