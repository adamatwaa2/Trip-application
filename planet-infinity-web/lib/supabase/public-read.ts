import "server-only";
import { cache } from "react";

/** Share the public data deadline across one render, including the footer. */
export const publicReadSignal = cache(() => AbortSignal.timeout(3_000));
