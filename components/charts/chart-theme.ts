"use client";

import { useTheme } from "next-themes";

// From the dataviz skill's validated default palette (references/palette.md).
// Fixed order - never cycled or reassigned by rank.
const CATEGORICAL_LIGHT = [
  "#2a78d6", // 1 blue
  "#eb6834", // 2 orange
  "#1baf7a", // 3 aqua
  "#eda100", // 4 yellow
  "#e87ba4", // 5 magenta
  "#008300", // 6 green
];
const CATEGORICAL_DARK = [
  "#3987e5",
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
  gridline: "#2c2c2a",
  axis: "#383835",
  mutedText: "#898781",
  secondaryText: "#c3c2b7",
  primaryText: "#ffffff",
  surface: "#1a1a19",
};

export function useChartColors() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return {
    dark,
    categorical: dark ? CATEGORICAL_DARK : CATEGORICAL_LIGHT,
    // Single hue for magnitude/sequential jobs (e.g. top-5 category bar chart) - same as categorical slot 1, for visual consistency with the line chart.
    sequential: dark ? CATEGORICAL_DARK[0] : CATEGORICAL_LIGHT[0],
    chrome: dark ? CHROME_DARK : CHROME_LIGHT,
  };
}
