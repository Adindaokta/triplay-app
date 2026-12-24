import React, { useState } from 'react';
import { formatRupiah } from '../utils/bookingRules';

export interface ChartDataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
  metadata?: string;
}

interface LineChartProps {
  data: ChartDataPoint[];
  title?: string;
  subtitle?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  primaryColor?: string; // hex or tailwind class
  secondaryColor?: string;
  height?: number;
  showDualLines?: boolean;
  valuePrefix?: string;
  formatValue?: (val: number) => string;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  title,
  subtitle,
  primaryLabel = 'Pendapatan',
  secondaryLabel = 'Pengeluaran',
  primaryColor = '#10b981', // Emerald
  secondaryColor = '#f59e0b', // Amber
  height = 240,
  showDualLines = false,
  formatValue = (v) => formatRupiah(v)
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
        Tidak ada data statistik grafik untuk ditampilkan.
      </div>
    );
  }

  // Calculate scales
  const allValues = data.flatMap((d) => [d.value, ...(showDualLines && d.secondaryValue !== undefined ? [d.secondaryValue] : [])]);
  const rawMax = Math.max(...allValues, 1000000);
  const maxVal = Math.ceil(rawMax / 1000000) * 1000000;
  const minVal = 0;

  const width = 700;
  const paddingX = 55;
  const paddingTop = 30;
  const paddingBottom = 40;
  const plotWidth = width - paddingX * 2;
  const plotHeight = height - paddingTop - paddingBottom;

  const getX = (index: number) => {
    if (data.length <= 1) return paddingX + plotWidth / 2;
    return paddingX + (index / (data.length - 1)) * plotWidth;
  };

  const getY = (val: number) => {
    const ratio = (val - minVal) / (maxVal - minVal || 1);
    return height - paddingBottom - ratio * plotHeight;
  };

  // Build SVG path string with smooth bezier curve
  const buildSmoothPath = (values: number[]) => {
    const points = values.map((v, i) => ({ x: getX(i), y: getY(v) }));
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
  };

  const primaryValues = data.map((d) => d.value);
  const secondaryValues = data.map((d) => d.secondaryValue ?? 0);

  const primaryLinePath = buildSmoothPath(primaryValues);
  const secondaryLinePath = showDualLines ? buildSmoothPath(secondaryValues) : '';

  // Area path for primary
  const primaryAreaPath = `${primaryLinePath} L ${getX(data.length - 1)} ${height - paddingBottom} L ${getX(0)} ${height - paddingBottom} Z`;

  // Grid steps (4 horizontal guidelines)
  const ySteps = [0, 0.33, 0.66, 1].map((ratio) => {
    const val = minVal + ratio * (maxVal - minVal);
    const y = height - paddingBottom - ratio * plotHeight;
    return { val, y };
  });

  return (
    <div className="w-full">
      {(title || subtitle) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            {title && <h3 className="text-base font-bold text-white tracking-wide">{title}</h3>}
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: primaryColor }} />
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
              <span className="text-gray-300">{primaryLabel}</span>
            </div>
            {showDualLines && (
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: secondaryColor }} />
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: secondaryColor }} />
                <span className="text-gray-300">{secondaryLabel}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SVG Container */}
      <div className="relative w-full overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          style={{ minHeight: `${height}px` }}
        >
          <defs>
            <linearGradient id="primaryAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.28" />
              <stop offset="85%" stopColor={primaryColor} stopOpacity="0.02" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
            </linearGradient>
            <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={primaryColor} floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {ySteps.map((step, idx) => (
            <g key={idx}>
              <line
                x1={paddingX}
                y1={step.y}
                x2={width - paddingX}
                y2={step.y}
                stroke="#334155"
                strokeWidth="1"
                strokeDasharray="4 4"
                strokeOpacity="0.4"
              />
              <text
                x={paddingX - 10}
                y={step.y + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="monospace"
              >
                {step.val >= 1000000
                  ? `Rp ${(step.val / 1000000).toFixed(step.val % 1000000 === 0 ? 0 : 1)} Jt`
                  : step.val > 0
                  ? `Rp ${(step.val / 1000).toFixed(0)} Rb`
                  : 'Rp 0'}
              </text>
            </g>
          ))}

          {/* Area Gradient under primary line */}
          <path d={primaryAreaPath} fill="url(#primaryAreaGrad)" />

          {/* Primary Line */}
          <path
            d={primaryLinePath}
            fill="none"
            stroke={primaryColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glowEffect)"
          />

          {/* Secondary Line (if dual lines) */}
          {showDualLines && secondaryLinePath && (
            <path
              d={secondaryLinePath}
              fill="none"
              stroke={secondaryColor}
              strokeWidth="2.5"
              strokeDasharray="6 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* X Axis Labels & Dots */}
          {data.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d.value);
            const isHovered = hoveredIdx === i;

            return (
              <g
                key={i}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Vertical hover guide bar */}
                {isHovered && (
                  <line
                    x1={cx}
                    y1={paddingTop}
                    x2={cx}
                    y2={height - paddingBottom}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    strokeOpacity="0.5"
                  />
                )}

                {/* Secondary Dot */}
                {showDualLines && d.secondaryValue !== undefined && (
                  <circle
                    cx={cx}
                    cy={getY(d.secondaryValue)}
                    r={isHovered ? 5.5 : 3.5}
                    fill={secondaryColor}
                    stroke="#0f172a"
                    strokeWidth="2"
                    className="transition-all"
                  />
                )}

                {/* Primary Dot */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6.5 : 4}
                  fill={isHovered ? '#ffffff' : primaryColor}
                  stroke={primaryColor}
                  strokeWidth={isHovered ? '3' : '2'}
                  className="transition-all shadow-lg"
                />

                {/* X Axis Label */}
                <text
                  x={cx}
                  y={height - paddingBottom + 18}
                  textAnchor="middle"
                  fill={isHovered ? '#34d399' : '#94a3b8'}
                  fontWeight={isHovered ? 'bold' : 'normal'}
                  fontSize="11"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Floating Tooltip */}
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div
            className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full transition-all duration-75"
            style={{
              left: `${(getX(hoveredIdx) / width) * 100}%`,
              top: `${Math.max(10, getY(data[hoveredIdx].value) - 12)}px`
            }}
          >
            <div className="bg-slate-950/95 border border-emerald-500/40 rounded-xl px-3 py-2 shadow-2xl backdrop-blur-md text-left text-xs whitespace-nowrap">
              <div className="font-bold text-white flex items-center justify-between gap-3 border-b border-white/10 pb-1 mb-1.5">
                <span>Bulan {data[hoveredIdx].label}</span>
                {data[hoveredIdx].metadata && (
                  <span className="text-[10px] text-emerald-400 font-mono">{data[hoveredIdx].metadata}</span>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
                    <span className="text-gray-300">{primaryLabel}:</span>
                  </div>
                  <span className="font-bold text-emerald-400">{formatValue(data[hoveredIdx].value)}</span>
                </div>

                {showDualLines && data[hoveredIdx].secondaryValue !== undefined && (
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: secondaryColor }} />
                      <span className="text-gray-300">{secondaryLabel}:</span>
                    </div>
                    <span className="font-bold text-amber-400">{formatValue(data[hoveredIdx].secondaryValue!)}</span>
                  </div>
                )}

                {showDualLines && data[hoveredIdx].secondaryValue !== undefined && (
                  <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/10 text-[11px]">
                    <span className="text-gray-400">Laba Bersih:</span>
                    <span className="font-bold text-teal-300">
                      {formatValue(data[hoveredIdx].value - data[hoveredIdx].secondaryValue!)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
