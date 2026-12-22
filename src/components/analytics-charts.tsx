"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AreaChart,
  BarChart3,
  Check,
  Copy,
  Download,
  PieChart,
  Shuffle,
} from "lucide-react";
import type {
  ChartPaletteId,
  ChartType,
  LinkClickPoint,
  LinkItem,
  ShopOrder,
  VisualizationPrefs,
} from "@/lib/types";
import { CHART_PALETTES } from "@/lib/themes";
import { formatMoney } from "@/lib/extended-store";

interface AnalyticsChartsProps {
  clickSeries: LinkClickPoint[];
  links: LinkItem[];
  orders: ShopOrder[];
  prefs: VisualizationPrefs;
  onChangePrefs: (next: VisualizationPrefs) => void;
  username: string;
}

const PALETTE_KEYS: ChartPaletteId[] = [
  "forest",
  "sunset",
  "coastal",
  "obsidian",
  "iris",
];

export function AnalyticsCharts({
  clickSeries,
  links,
  orders,
  prefs,
  onChangePrefs,
  username,
}: AnalyticsChartsProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const palette = CHART_PALETTES[prefs.palette] ?? CHART_PALETTES.forest;

  // Build unified 7-day series combining click rows and order revenue
  const series = useMemo(() => {
    const revByDay = new Map<string, { revenue: number; orders: number }>();
    for (const order of orders) {
      const key = order.createdAt.slice(0, 10);
      const curr = revByDay.get(key) ?? { revenue: 0, orders: 0 };
      revByDay.set(key, {
        revenue: curr.revenue + order.amount,
        orders: curr.orders + 1,
      });
    }
    return clickSeries.map((pt) => {
      const extra = revByDay.get(pt.date);
      return {
        ...pt,
        revenue: extra?.revenue ?? 0,
        orders: extra?.orders ?? 0,
      };
    });
  }, [clickSeries, orders]);

  const values = series.map((pt) =>
    prefs.metric === "revenue" ? pt.revenue : pt.clicks
  );
  const maxVal = Math.max(1, ...values);
  const totalMetric = values.reduce((a, b) => a + b, 0);

  // Donut breakdown slices (top 5 links by clicks)
  const donutSlices = useMemo(() => {
    const sorted = [...links]
      .filter((l) => l.click_count > 0)
      .sort((a, b) => b.click_count - a.click_count)
      .slice(0, 5);
    const total = sorted.reduce((s, l) => s + l.click_count, 0);
    if (total === 0) return [];
    const sliceColors = [
      palette.primary,
      palette.secondary,
      "#4F7762",
      "#8C7A6B",
      "#C4B8A5",
    ];
    let cumulative = 0;
    return sorted.map((item, idx) => {
      const pct = item.click_count / total;
      const start = cumulative;
      cumulative += pct;
      return {
        id: item.id,
        label: item.title,
        value: item.click_count,
        pct,
        start,
        end: cumulative,
        color: sliceColors[idx % sliceColors.length],
      };
    });
  }, [links, palette.primary, palette.secondary]);

  const handleRemixPalette = () => {
    const idx = PALETTE_KEYS.indexOf(prefs.palette);
    const next = PALETTE_KEYS[(idx + 1) % PALETTE_KEYS.length];
    onChangePrefs({ ...prefs, palette: next });
  };

  const handleCopyShareSummary = async () => {
    const summary = {
      creator: `@${username}`,
      chartType: prefs.chartType,
      metric: prefs.metric,
      palette: prefs.palette,
      total: totalMetric,
      series: series.map((s) => ({
        date: s.date,
        label: s.label,
        clicks: s.clicks,
        revenue: s.revenue,
      })),
    };
    const text = `Linkleaf Visualization (@${username}) — ${prefs.metric === "revenue" ? formatMoney(totalMetric) : `${totalMetric} clicks`} (7d)\n${JSON.stringify(summary, null, 2)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `linkleaf-${username}-${prefs.metric}-${prefs.chartType}.svg`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  // Area chart coordinates
  const chartW = 560;
  const chartH = 175;
  const padX = 28;
  const padY = 20;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const areaPoints = series.map((pt, i) => {
    const x =
      series.length > 1
        ? padX + (i / (series.length - 1)) * innerW
        : padX + innerW / 2;
    const val = prefs.metric === "revenue" ? pt.revenue : pt.clicks;
    const y = padY + innerH - (val / maxVal) * innerH;
    return { x, y, val, label: pt.label, date: pt.date };
  });

  const linePath = areaPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath =
    areaPoints.length > 0
      ? `${linePath} L ${areaPoints[areaPoints.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${areaPoints[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`
      : "";

  const hoveredPoint = hoveredIdx !== null ? series[hoveredIdx] : null;

  return (
    <div className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#1D1B18]">
            Interactive data studio — remix & share
          </h2>
          <p className="mt-0.5 text-xs text-[#615A50]">
            Switch chart views, remix color palettes, inspect points, or export SVG.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleRemixPalette}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
          >
            <Shuffle className="h-3 w-3" />
            {palette.name}
          </button>
          <button
            type="button"
            onClick={handleCopyShareSummary}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C7] bg-white px-3 py-1.5 text-xs font-medium text-[#1D1B18] hover:bg-[#EFEAE0]"
          >
            {copiedShare ? (
              <>
                <Check className="h-3 w-3 text-emerald-700" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Share JSON
              </>
            )}
          </button>
          {prefs.chartType !== "donut" && (
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1D3C2E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#27513E]"
            >
              <Download className="h-3 w-3" />
              Export SVG
            </button>
          )}
        </div>
      </div>

      {/* Controls bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#EFEAE0] py-3">
        <div className="flex items-center gap-1">
          {(
            [
              { id: "bar", label: "Bar", icon: BarChart3 },
              { id: "area", label: "Area", icon: AreaChart },
              { id: "donut", label: "Share", icon: PieChart },
            ] as Array<{
              id: ChartType;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }>
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangePrefs({ ...prefs, chartType: id })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                prefs.chartType === id
                  ? "bg-[#1D3C2E] text-white"
                  : "bg-[#F4EFE6] text-[#5B544B] hover:bg-[#E8E1D4]"
              }`}
            >
              <Icon className="h-3 w-3" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {prefs.chartType !== "donut" && (
            <div className="flex items-center rounded-full bg-[#F4EFE6] p-0.5">
              {(["clicks", "revenue"] as const).map((metric) => (
                <button
                  key={metric}
                  type="button"
                  onClick={() => onChangePrefs({ ...prefs, metric })}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                    prefs.metric === metric
                      ? "bg-white text-[#1D1B18] shadow-xs"
                      : "text-[#6B6358]"
                  }`}
                >
                  {metric}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onChangePrefs({ ...prefs, showGrid: !prefs.showGrid })}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              prefs.showGrid
                ? "border-[#1D3C2E] bg-[#EEF4EE] text-[#1D3C2E]"
                : "border-[#DFD6C7] text-[#6B6358]"
            }`}
          >
            Grid
          </button>
          <button
            type="button"
            onClick={() =>
              onChangePrefs({ ...prefs, showValues: !prefs.showValues })
            }
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              prefs.showValues
                ? "border-[#1D3C2E] bg-[#EEF4EE] text-[#1D3C2E]"
                : "border-[#DFD6C7] text-[#6B6358]"
            }`}
          >
            Labels
          </button>
          {prefs.chartType === "bar" && (
            <button
              type="button"
              onClick={() =>
                onChangePrefs({ ...prefs, roundedBars: !prefs.roundedBars })
              }
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                prefs.roundedBars
                  ? "border-[#1D3C2E] bg-[#EEF4EE] text-[#1D3C2E]"
                  : "border-[#DFD6C7] text-[#6B6358]"
              }`}
            >
              Rounded
            </button>
          )}
        </div>
      </div>

      {/* Live tooltip readout */}
      <div className="mt-3 flex min-h-6 items-center justify-between text-xs">
        <span className="text-[#6B6358]">
          {hoveredPoint ? (
            <>
              <span className="font-semibold text-[#1D1B18]">
                {hoveredPoint.label} ({hoveredPoint.date})
              </span>{" "}
              —{" "}
              {prefs.metric === "revenue"
                ? `${formatMoney(hoveredPoint.revenue)} across ${hoveredPoint.orders} order${hoveredPoint.orders === 1 ? "" : "s"}`
                : `${hoveredPoint.clicks} click${hoveredPoint.clicks === 1 ? "" : "s"}`}
            </>
          ) : (
            "Hover any bar or point to inspect values."
          )}
        </span>
        <span className="font-mono font-medium" style={{ color: palette.primary }}>
          7d total:{" "}
          {prefs.metric === "revenue"
            ? formatMoney(totalMetric)
            : `${totalMetric} clicks`}
        </span>
      </div>

      {/* Chart canvas */}
      {prefs.chartType === "bar" && (
        <div className="mt-2 overflow-x-auto">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${chartW} ${chartH + 24}`}
            className="h-52 w-full min-w-[320px]"
            role="img"
            aria-label="Interactive bar chart"
          >
            {prefs.showGrid &&
              [0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padY + innerH - t * innerH;
                return (
                  <line
                    key={t}
                    x1={padX}
                    x2={chartW - padX}
                    y1={y}
                    y2={y}
                    stroke="#EAE4D8"
                    strokeDasharray="4 4"
                  />
                );
              })}
            {series.map((pt, i) => {
              const slotW = innerW / series.length;
              const barW = Math.min(44, slotW * 0.62);
              const val = prefs.metric === "revenue" ? pt.revenue : pt.clicks;
              const h = val > 0 ? Math.max(8, (val / maxVal) * innerH) : 4;
              const x = padX + i * slotW + (slotW - barW) / 2;
              const y = padY + innerH - h;
              const active = hoveredIdx === i;
              return (
                <g
                  key={pt.date}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <rect
                    x={x}
                    y={padY}
                    width={barW}
                    height={innerH}
                    rx={prefs.roundedBars ? 10 : 2}
                    fill={palette.track}
                  />
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={prefs.roundedBars ? 10 : 2}
                    fill={
                      val > 0
                        ? active
                          ? palette.secondary
                          : palette.primary
                        : "#DFD6C7"
                    }
                    className="transition-all duration-200"
                  />
                  {prefs.showValues && (
                    <text
                      x={x + barW / 2}
                      y={Math.max(12, y - 6)}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#615A50"
                      fontFamily="ui-monospace, monospace"
                    >
                      {prefs.metric === "revenue"
                        ? val > 0
                          ? `$${val}`
                          : "0"
                        : val}
                    </text>
                  )}
                  <text
                    x={x + barW / 2}
                    y={chartH + 12}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#6B6358"
                    fontWeight={active ? "700" : "500"}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {prefs.chartType === "area" && (
        <div className="mt-2 overflow-x-auto">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${chartW} ${chartH + 24}`}
            className="h-52 w-full min-w-[320px]"
            role="img"
            aria-label="Interactive area chart"
          >
            {prefs.showGrid &&
              [0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padY + innerH - t * innerH;
                return (
                  <line
                    key={t}
                    x1={padX}
                    x2={chartW - padX}
                    y1={y}
                    y2={y}
                    stroke="#EAE4D8"
                    strokeDasharray="4 4"
                  />
                );
              })}
            {areaPath && <path d={areaPath} fill={palette.glow} />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={palette.primary}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {areaPoints.map((pt, i) => {
              const active = hoveredIdx === i;
              return (
                <g
                  key={pt.date}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 7 : 5}
                    fill="#FFFFFF"
                    stroke={palette.primary}
                    strokeWidth="2.5"
                  />
                  {prefs.showValues && (
                    <text
                      x={pt.x}
                      y={Math.max(12, pt.y - 11)}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#615A50"
                      fontFamily="ui-monospace, monospace"
                    >
                      {prefs.metric === "revenue" ? `$${pt.val}` : pt.val}
                    </text>
                  )}
                  <text
                    x={pt.x}
                    y={chartH + 12}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#6B6358"
                    fontWeight={active ? "700" : "500"}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {prefs.chartType === "donut" && (
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-[180px_1fr]">
          {donutSlices.length === 0 ? (
            <div className="col-span-2 rounded-2xl border border-dashed border-[#DFD6C7] bg-[#FAF8F4] p-8 text-center text-xs text-[#6B6358]">
              Share clicks will appear here once your links start receiving visits.
            </div>
          ) : (
            <>
              <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
                <div
                  className="h-40 w-40 rounded-full"
                  style={{
                    background: `conic-gradient(${donutSlices
                      .map(
                        (s) =>
                          `${s.color} ${(s.start * 100).toFixed(1)}% ${(s.end * 100).toFixed(1)}%`
                      )
                      .join(", ")})`,
                  }}
                />
                <div className="absolute flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white text-center shadow-xs">
                  <span className="font-serif text-xl font-semibold text-[#1D1B18]">
                    {donutSlices.reduce((s, x) => s + x.value, 0)}
                  </span>
                  <span className="text-[10px] text-[#7A7165]">top clicks</span>
                </div>
              </div>
              <div className="space-y-2.5">
                {donutSlices.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="truncate font-medium text-[#1D1B18]">
                        {s.label}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[#615A50]">
                      {s.value} ({Math.round(s.pct * 100)}%)
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
