"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

// From the dataviz skill's palette formula, re-ordered to lead with this
// app's violet brand accent (references/palette.md slot 7), validated with
// scripts/validate_palette.js against this app's navy dark surface
// (#12101c) - both modes pass CVD separation, normal-vision floor, and
// contrast with zero warnings.
const CATEGORICAL_LIGHT = [
  "#4a3aa7", // 1 violet (brand)
  "#eb6834", // 2 orange
  "#1baf7a", // 3 aqua
  "#eda100", // 4 yellow
  "#e87ba4", // 5 magenta
  "#008300", // 6 green
];
const CATEGORICAL_DARK = [
  "#9085e9",
  "#d95926",
  "#199e70",
  "#c98500",
  "#d55181",
  "#008300",
];

const CHROME_LIGHT = {
  gridline: "#e1e0d9",
  axis: "#c3c2b7",
  mutedText: "#898781",
  secondaryText: "#52514e",
  primaryText: "#0b0b0b",
  surface: "#fcfcfb",
};
const CHROME_DARK = {
  gridline: "#242032",
  axis: "#332e4d",
  mutedText: "#8b87a8",
  secondaryText: "#c3c2b7",
  primaryText: "#ffffff",
  surface: "#12101c",
};

export function useChartColors() {
  const { resolvedTheme } = useTheme();
  // First render (server + pre-hydration client) must be deterministic, or
  // React throws a hydration mismatch - resolvedTheme is unknown to the
  // server, so `dark` stays false until we know we're mounted on the
  // client, then a normal post-mount re-render picks up the real theme.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";
  return {
    dark,
    categorical: dark ? CATEGORICAL_DARK : CATEGORICAL_LIGHT,
    // Single hue for magnitude/sequential jobs (e.g. top-5 category bar chart) - same as categorical slot 1, for visual consistency with the line chart.
    sequential: dark ? CATEGORICAL_DARK[0] : CATEGORICAL_LIGHT[0],
    chrome: dark ? CHROME_DARK : CHROME_LIGHT,
  };
}
