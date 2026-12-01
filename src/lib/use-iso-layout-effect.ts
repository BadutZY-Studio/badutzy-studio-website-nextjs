import { useEffect, useLayoutEffect } from "react";

/** useLayoutEffect on the client (sets hidden start states before the first paint), useEffect on the server. */
export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
