import { useMemo, useState } from 'react';
import { BarChart3, PieChart } from 'lucide-react';
import { formatRupiah, type DashboardSummary } from '../../lib/finance.mjs';
import { CHART_PALETTE } from '../utils/categoryTheme';

interface AnalyticsChartsProps {
  summary: DashboardSummary;
}

export default function AnalyticsCharts({ summary }: AnalyticsChartsProps) {
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [doughnutMode, setDoughnutMode] = useState<'category' | 'compare'>('category');

  const maxDailyValue = useMemo(() => {
    const peak = Math.max(
      1,
      ...summary.dailySeries.map((d) => Math.max(d.pemasukan, d.pengeluaran))
    );
    return peak;
  }, [summary.dailySeries]);

  const activeDayPoint = useMemo(() => {
    if (hoveredDay === null) return null;
    return summary.dailySeries.find((d) => d.day === hoveredDay) || null;
  }, [hoveredDay, summary.dailySeries]);

  // Doughnut segments (either Category breakdown or Today vs Yesterday comparison)
  const doughnutSlices = useMemo(() => {
    if (doughnutMode === 'compare') {
      const todayAbs = Math.max(0, summary.pengeluaranHariIni);
      const yesterdayAbs = Math.max(0, summary.pengeluaranKemarin);
      const total = todayAbs + yesterdayAbs;
      if (total === 0) return [];
      return [
        {
          label: 'Pengeluaran Hari Ini',
          value: todayAbs,
          pct: Math.round((todayAbs / total) * 100),
          color: '#10B981',
        },
        {
          label: 'Pengeluaran Kemarin',
          value: yesterdayAbs,
          pct: Math.round((yesterdayAbs / total) * 100),
          color: '#F59E0B',
        },
      ].filter((s) => s.value > 0);
    }

    return summary.expenseByCategory.map((cat, idx) => ({
      label: cat.name,
      value: cat.total,
      pct: cat.percentage,
      color: CHART_PALETTE[idx % CHART_PALETTE.length],
    }));
  }, [doughnutMode, summary]);

  const doughnutTotal = useMemo(
    () => doughnutSlices.reduce((sum, s) => sum + s.value, 0),
    [doughnutSlices]
  );

  // Precompute stroke dasharray offsets for crisp SVG doughnut
  const ringR = 54;
  const ringC = 2 * Math.PI * ringR;
  const renderedArcs = useMemo(() => {
    let cumulative = 0;
    return doughnutSlices.map((slice) => {
      const fraction = doughnutTotal > 0 ? slice.value / doughnutTotal : 0;
      const length = fraction * ringC;
      const offset = -cumulative;
      cumulative += length;
      return { ...slice, length, offset };
    });
  }, [doughnutSlices, doughnutTotal, ringC]);

  return (
    <div className="space-y-4">
      {/* 1. Interactive Daily Bar Chart (Pemasukan vs Pengeluaran) */}
      <section className="rounded-3xl border-2 border-b-4 border-neutral-200/90 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <BarChart3 className="h-4 w-4" />
              </span>
              <h2 className="text-[15px] font-bold text-neutral-950">
                Pemasukan vs Pengeluaran Harian
              </h2>
            </div>
            <p className="mt-1 text-[12px] text-neutral-400">
              Arahkan kursor atau ketuk batang tanggal untuk melihat rincian nominal
            </p>
          </div>

          <div className="flex items-center gap-3 text-[11.5px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
              Pemasukan
            </span>
            <span className="inline-flex items-center gap-1.5 text-orange-600">
              <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" />
              Pengeluaran
            </span>
          </div>
        </div>

        {/* Live hover readout pill */}
        <div className="mt-3 flex min-h-[34px] flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3 py-1.5 text-[12px]">
          {activeDayPoint ? (
            <>
              <span className="font-mono font-bold text-neutral-700">
                Tanggal {activeDayPoint.date}
              </span>
              <div className="flex items-center gap-3 font-mono font-semibold">
                <span className="text-emerald-600">
                  +{formatRupiah(activeDayPoint.pemasukan)}
                </span>
                <span className="text-orange-600">
                  -{formatRupiah(activeDayPoint.pengeluaran)}
                </span>
              </div>
            </>
          ) : (
            <>
              <span className="font-medium text-neutral-500">Total Saldo Akhir Bulan Ini</span>
              <span
                className={`font-mono text-[13.5px] font-bold ${
                  summary.totalSaldoAkhir >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {formatRupiah(summary.totalSaldoAkhir)}
              </span>
            </>
          )}
        </div>

        {/* Bar chart SVG canvas */}
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="flex h-44 min-w-[460px] items-end gap-1 border-b border-neutral-200 px-1 pt-3">
            {summary.dailySeries.map((pt) => {
              const incH = pt.pemasukan > 0 ? Math.max(6, Math.round((pt.pemasukan / maxDailyValue) * 100)) : 0;
              const expH = pt.pengeluaran > 0 ? Math.max(6, Math.round((pt.pengeluaran / maxDailyValue) * 100)) : 0;
              const isSelected = hoveredDay === pt.day;
              const showLabel = pt.day === 1 || pt.day % 5 === 0 || pt.day === summary.dailySeries.length;

              return (
                <button
                  key={pt.day}
                  type="button"
                  onMouseEnter={() => setHoveredDay(pt.day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(pt.day)}
                  onClick={() => setHoveredDay(isSelected ? null : pt.day)}
                  className={`group flex h-full flex-1 flex-col items-center justify-end rounded-t-md pt-1 transition-colors cursor-pointer ${
                    isSelected ? 'bg-neutral-100' : 'hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex h-full w-full items-end justify-center gap-[2px] px-[1px]">
                    <div
                      className="w-1/2 max-w-[7px] rounded-t-sm bg-emerald-500 transition-all duration-300"
                      style={{ height: `${incH}%` }}
                    />
                    <div
                      className="w-1/2 max-w-[7px] rounded-t-sm bg-orange-500 transition-all duration-300"
                      style={{ height: `${expH}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1.5 font-mono text-[9.5px] ${
                      isSelected
                        ? 'font-bold text-neutral-950'
                        : showLabel
                          ? 'text-neutral-400'
                          : 'text-transparent'
                    }`}
                  >
                    {pt.day}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Interactive Doughnut Chart (Per Kategori / Hari Ini vs Kemarin) */}
      <section className="rounded-3xl border-2 border-b-4 border-neutral-200/90 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <PieChart className="h-4 w-4" />
            </span>
            <h2 className="text-[15px] font-bold text-neutral-950">Distribusi Pengeluaran</h2>
          </div>

          <div className="inline-flex rounded-full bg-neutral-100 p-0.5 text-[11.5px] font-semibold">
            <button
              type="button"
              onClick={() => setDoughnutMode('category')}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                doughnutMode === 'category'
                  ? 'bg-white text-neutral-950 shadow-2xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Per Kategori
            </button>
            <button
              type="button"
              onClick={() => setDoughnutMode('compare')}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                doughnutMode === 'compare'
                  ? 'bg-white text-neutral-950 shadow-2xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Hari Ini vs Kemarin
            </button>
          </div>
        </div>

        {doughnutTotal === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-neutral-200 py-8 text-center text-[13px] text-neutral-400">
            {doughnutMode === 'compare'
              ? 'Belum ada pengeluaran hari ini maupun kemarin.'
              : 'Belum ada pengeluaran tercatat pada bulan ini.'}
          </p>
        ) : (
          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            {/* Crisp SVG Doughnut */}
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={ringR}
                  fill="none"
                  strokeWidth="18"
                  className="stroke-neutral-100"
                />
                {renderedArcs.map((arc) => (
                  <circle
                    key={arc.label}
                    cx="70"
                    cy="70"
                    r={ringR}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth="18"
                    strokeDasharray={`${arc.length} ${ringC}`}
                    strokeDashoffset={arc.offset}
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  Total
                </span>
                <span className="mt-0.5 font-mono text-[12px] font-bold text-neutral-900">
                  {formatRupiah(doughnutTotal)}
                </span>
              </div>
            </div>

            {/* Clean Color Legend */}
            <ul className="w-full flex-1 space-y-2.5">
              {doughnutSlices.map((slice) => (
                <li key={slice.label} className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate text-[13px] font-semibold text-neutral-800">
                      {slice.label}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[12.5px]">
                    <span className="font-bold text-neutral-900">{formatRupiah(slice.value)}</span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-600">
                      {slice.pct}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
