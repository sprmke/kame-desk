/** Shared ApexCharts options matching Vuexy analytics charts. */

export const vuexyApexFont = {
  fontFamily: '"Public Sans", ui-sans-serif, system-ui, sans-serif',
};

export const vuexyChartColors = [
  "#4B97DE",
  "#28C76F",
  "#FF9F43",
  "#00BAD1",
  "#FF4C51",
  "#7C8CA3",
];

export function vuexyApexBase(isDark: boolean) {
  const muted = isDark ? "#A4ADB9" : "#52677F";
  const border = isDark ? "#313740" : "#DCE5EF";
  const surface = isDark ? "#181E25" : "#FFFFFF";
  const ink = isDark ? "#DFE3EA" : "#22344A";

  return {
    chart: {
      fontFamily: vuexyApexFont.fontFamily,
      toolbar: { show: false },
      zoom: { enabled: false },
      background: "transparent",
    },
    colors: vuexyChartColors,
    dataLabels: { enabled: false },
    grid: {
      borderColor: border,
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
    },
    legend: {
      fontSize: "13px",
      labels: { colors: muted },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      style: { fontSize: "13px", fontFamily: vuexyApexFont.fontFamily },
    },
    xaxis: {
      labels: {
        style: {
          colors: muted,
          fontSize: "13px",
          fontFamily: vuexyApexFont.fontFamily,
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: {
          colors: muted,
          fontSize: "13px",
          fontFamily: vuexyApexFont.fontFamily,
        },
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        columnWidth: "40%",
      },
    },
    stroke: { curve: "smooth" as const, width: 2 },
    fill: {
      type: "gradient" as const,
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 90, 100],
      },
    },
    states: {
      hover: { filter: { type: "none" as const } },
      active: { filter: { type: "none" as const } },
    },
    theme: { mode: isDark ? ("dark" as const) : ("light" as const) },
    _meta: { muted, border, surface, ink },
  };
}

/** Tonal bars with one solid highlight (Earning reports pattern). */
export function vuexyBarSeriesColors(length: number, highlightIndex: number) {
  return Array.from({ length }, (_, i) =>
    i === highlightIndex
      ? vuexyChartColors[0]
      : `color-mix(in srgb, ${vuexyChartColors[0]} 24%, transparent)`,
  );
}
