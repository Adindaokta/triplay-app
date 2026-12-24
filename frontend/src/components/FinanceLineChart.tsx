import React, { useState } from 'react';
import { formatRupiah } from '../utils/bookingRules';

export interface DataPoint {
  label: string;
  revenue?: number;
  expense?: number;
  value?: number;
}

interface FinanceLineChartProps {
  data: DataPoint[];
  type?: 'single' | 'dual';
  color?: string; // e.g. '#10b981' for green, '#f43f5e' for red
  valuePrefix?: string;
  height?: number;
  showGrid?: boolean;
}

export const FinanceLineChart: React.FC<FinanceLineChartProps> = ({
  data,
  type = 'single',
  color = '#10b981',
  height = 240,
  showGrid = true
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className="text-xs text-neutral-400 py-8 text-center">Tidak ada data grafik</div>;
  }

  // Calculate scales
  const values: number[] = [];
  data.forEach((d) => {
    if (typeof d.value === 'number') values.push(d.value);
    if (typeof d.revenue === 'number') values.push(d.revenue);
    if (typeof d.expense === 'number') values.push(d.expense);
  });

  const maxValue = Math.max(...values, 1000000);
  const paddingLeft = 65;
  const paddingRight = 30;
  const paddingTop = 25;
  const paddingBottom = 40;

  const width = 640; // SVG coordinate viewBox width
  const plotWidth = width - paddingLeft - paddingRight;
  const plotHeight = height - paddingTop - paddingBottom;

  const getX = (index: number) => {
    if (data.length <= 1) return paddingLeft + plotWidth / 2;
    return paddingLeft + (index / (data.length - 1)) * plotWidth;
  };

  const getY = (val: number) => {
    const ratio = Math.min(Math.max(val / maxValue, 0), 1);
    return paddingTop + plotHeight - ratio * plotHeight;
  };

  // Build SVG path
  const buildPath = (key: 'value' | 'revenue' | 'expense') => {
    const points = data.map((d, i) => {
      const val = (d[key] as number) || 0;
      return { x: getX(i), y: getY(val) };
    });

    if (points.length === 0) return '';

    // Smooth curve using cubic bezier
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return path;
  };

  const buildAreaPath = (key: 'value' | 'revenue' | 'expense') => {
    const linePath = buildPath(key);
    if (!linePath) return '';
    const lastX = getX(data.length - 1);
    const firstX = getX(0);
    const bottomY = paddingTop + plotHeight;
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  // Generate 4 horizontal grid lines
  const gridTicks = [0, 0.33, 0.66, 1].map((pct) => ({
    value: Math.round(maxValue * pct),
    y: paddingTop + plotHeight - pct * plotHeight
  }));

  return (
    <div className="w-full relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="primaryAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="90%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>

          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
            <stop offset="90%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>

          <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
            <stop offset="90%" stopColor="#f43f5e" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* HORIZONTAL GRID LINES & LABELS */}
        {showGrid &&
          gridTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={paddingLeft}
                y1={tick.y}
                x2={width - paddingRight}
                y2={tick.y}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeDasharray="4 4"
              />
              <text
                x={paddingLeft - 8}
                y={tick.y + 3}
                fill="rgba(156, 163, 175, 0.8)"
                fontSize="9"
                textAnchor="end"
                fontFamily="monospace"
              >
                {tick.value >= 1000000
                  ? `${(tick.value / 1000000).toFixed(1)}Jt`
                  : `${Math.round(tick.value / 1000)}k`}
              </text>
            </g>
          ))}

        {/* DUAL MODE OR SINGLE MODE */}
        {type === 'dual' ? (
          <>
            {/* EXPENSE AREA & LINE (RED) */}
            <path d={buildAreaPath('expense')} fill="url(#expenseGrad)" />
            <path
              d={buildPath('expense')}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* REVENUE AREA & LINE (GREEN) */}
            <path d={buildAreaPath('revenue')} fill="url(#revenueGrad)" />
            <path
              d={buildPath('revenue')}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* POINTS */}
            {data.map((d, i) => {
              const rx = getX(i);
              const ry = getY(d.revenue || 0);
              const ey = getY(d.expense || 0);
              const isHovered = hoverIndex === i;

              return (
                <g key={i}>
                  {/* REVENUE DOT */}
                  <circle
                    cx={rx}
                    cy={ry}
                    r={isHovered ? 5.5 : 3.5}
                    fill="#10b981"
                    stroke="#022c22"
                    strokeWidth="2"
                    className="transition-all duration-200"
                  />
                  {/* EXPENSE DOT */}
                  <circle
                    cx={rx}
                    cy={ey}
                    r={isHovered ? 5.5 : 3.5}
                    fill="#f43f5e"
                    stroke="#4c0519"
                    strokeWidth="2"
                    className="transition-all duration-200"
                  />
                </g>
              );
            })}
          </>
        ) : (
          <>
            {/* SINGLE LINE */}
            <path d={buildAreaPath('value')} fill="url(#primaryAreaGrad)" />
            <path
              d={buildPath('value')}
              fill="none"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* POINTS */}
            {data.map((d, i) => {
              const x = getX(i);
              const y = getY(d.value || 0);
              const isHovered = hoverIndex === i;

              return (
                <g key={i}>
                  {isHovered && (
                    <circle
                      cx={x}
                      cy={y}
                      r="9"
                      fill={color}
                      opacity="0.25"
                      className="animate-ping"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 6 : 4}
                    fill={color}
                    stroke="#0a0a0a"
                    strokeWidth="2.5"
                    className="transition-all duration-200"
                  />
                </g>
              );
            })}
          </>
        )}

        {/* X-AXIS LABELS & HIT DETECTORS */}
        {data.map((d, i) => {
          const x = getX(i);
          const isHovered = hoverIndex === i;

          return (
            <g key={i}>
              {/* Interactive Hit Column */}
              <rect
                x={x - plotWidth / (data.length * 2)}
                y={paddingTop}
                width={plotWidth / data.length}
                height={plotHeight + 25}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoverIndex(i)}
                onMouseLeave={() => setHoverIndex(null)}
              />

              {/* Vertical Guide Line on Hover */}
              {isHovered && (
                <line
                  x1={x}
                  y1={paddingTop}
                  x2={x}
                  y2={paddingTop + plotHeight}
                  stroke="rgba(255, 255, 255, 0.25)"
                  strokeDasharray="2 2"
                />
              )}

              {/* X Axis Month / Date Label */}
              <text
                x={x}
                y={paddingTop + plotHeight + 20}
                fill={isHovered ? '#ffffff' : 'rgba(156, 163, 175, 0.9)'}
                fontSize={isHovered ? '11' : '10'}
                fontWeight={isHovered ? 'bold' : 'normal'}
                textAnchor="middle"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* HOVER TOOLTIP POPUP */}
      {hoverIndex !== null && data[hoverIndex] && (
        <div
          className="absolute z-20 pointer-events-none transform -translate-x-1/2 bg-neutral-950/95 border border-white/20 backdrop-blur-md rounded-xl p-2.5 shadow-2xl text-xs whitespace-nowrap"
          style={{
            left: `${((getX(hoverIndex) / width) * 100).toFixed(1)}%`,
            top: '8px'
          }}
        >
          <div className="font-bold text-white mb-1">{data[hoverIndex].label}</div>
          {type === 'dual' ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Pemasukan:</span>
                <span className="font-bold font-mono">
                  {formatRupiah(data[hoverIndex].revenue || 0)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                <span>Pengeluaran:</span>
                <span className="font-bold font-mono">
                  {formatRupiah(data[hoverIndex].expense || 0)}
                </span>
              </div>
              <div className="pt-1 mt-1 border-t border-white/10 flex items-center justify-between text-neutral-300">
                <span>Laba Bersih:</span>
                <span className="font-bold font-mono text-emerald-300">
                  {formatRupiah(
                    (data[hoverIndex].revenue || 0) - (data[hoverIndex].expense || 0)
                  )}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-white font-mono font-bold">
              {formatRupiah(data[hoverIndex].value || 0)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
