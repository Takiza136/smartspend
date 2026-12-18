import { useEffect, useMemo, useState } from 'react';
import { BarChart3, PieChart } from 'lucide-react';
import { formatRupiah, type DashboardSummary } from '../../lib/finance.mjs';
import { CHART_PALETTE } from '../utils/categoryTheme';

interface AnalyticsChartsProps {
  summary: DashboardSummary;
}

export default function AnalyticsCharts({ summary }: AnalyticsChartsProps) {
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [doughnutMode, setDoughnutMode] = useState<'category' | 'compare'>('category');

  useEffect(() => {
    setHoveredDay(null);
  }, [summary.month]);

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
          color: '#58CC02',
        },
        {
          label: 'Pengeluaran Kemarin',
          value: yesterdayAbs,
          pct: Math.round((yesterdayAbs / total) * 100),
          color: '#FF9600',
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
      <section className="rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white p-5 shadow-xs sm:p-6 dark:border-[#2C4451] dark:bg-[#1B2C35]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-[#58CC02]/20 dark:text-[#7CE82B]">
                <BarChart3 className="h-4.5 w-4.5" />
              </span>
              <h2 className="text-[15.5px] font-extrabold text-[#14232B] dark:text-white">
                Pemasukan vs Pengeluaran Harian
              </h2>
            </div>
            <p className="mt-1 text-[12px] font-semibold text-[#5E7B87] dark:text-[#8CA8B7]">
              Arahkan kursor atau ketuk batang tanggal untuk melihat rincian nominal
            </p>
          </div>

          <div className="flex items-center gap-3 text-[12px] font-extrabold">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-[#7CE82B]">
              <span className="h-3 w-3 rounded-sm bg-[#58CC02]" />
              Pemasukan
            </span>
            <span className="inline-flex items-center gap-1.5 text-orange-600 dark:text-[#FFB340]">
              <span className="h-3 w-3 rounded-sm bg-[#FF9600]" />
              Pengeluaran
            </span>
          </div>
        </div>

        {/* Live hover readout pill */}
        <div className="mt-3.5 flex min-h-[38px] flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#E0ECE5] bg-[#F5FAF7] px-3.5 py-2 text-[12.5px] dark:border-[#283E4A] dark:bg-[#142229]">
          {activeDayPoint ? (
            <>
              <span className="font-mono font-extrabold text-[#14232B] dark:text-white">
                Tanggal {activeDayPoint.date}
              </span>
              <div className="flex items-center gap-3 font-mono font-extrabold">
                <span className="text-emerald-600 dark:text-[#7CE82B]">
                  +{formatRupiah(activeDayPoint.pemasukan)}
                </span>
                <span className="text-orange-600 dark:text-[#FFB340]">
                  -{formatRupiah(activeDayPoint.pengeluaran)}
                </span>
              </div>
            </>
          ) : (
            <>
              <span className="font-bold text-[#526E7A] dark:text-[#8CA8B7]">
                Total Saldo Akhir Bulan Ini
              </span>
              <span
                className={`font-mono text-[14px] font-extrabold ${
                  summary.totalSaldoAkhir >= 0
                    ? 'text-emerald-700 dark:text-[#7CE82B]'
                    : 'text-rose-600 dark:text-[#FF7878]'
                }`}
              >
                {formatRupiah(summary.totalSaldoAkhir)}
              </span>
            </>
          )}
        </div>

        {/* Bar chart canvas */}
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="flex h-44 min-w-[460px] items-end gap-1 border-b-2 border-[#D4E3DB] px-1 pt-3 dark:border-[#2A404D]">
            {summary.dailySeries.map((pt) => {
              const incH =
                pt.pemasukan > 0
                  ? Math.max(7, Math.round((pt.pemasukan / maxDailyValue) * 100))
                  : 0;
              const expH =
                pt.pengeluaran > 0
                  ? Math.max(7, Math.round((pt.pengeluaran / maxDailyValue) * 100))
                  : 0;
              const isSelected = hoveredDay === pt.day;
              const showLabel =
                pt.day === 1 || pt.day % 5 === 0 || pt.day === summary.dailySeries.length;

              return (
                <button
                  key={pt.day}
                  type="button"
                  onMouseEnter={() => setHoveredDay(pt.day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(pt.day)}
                  onClick={() => setHoveredDay(isSelected ? null : pt.day)}
                  className={`group flex h-full flex-1 flex-col items-center justify-end rounded-t-lg pt-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E5F0EA] dark:bg-[#253B47]'
                      : 'hover:bg-[#F1F7F4] dark:hover:bg-[#20333D]'
                  }`}
                >
                  <div className="flex h-full w-full items-end justify-center gap-[2px] px-[1px]">
                    <div
                      className="w-1/2 max-w-[7px] rounded-t-sm bg-[#58CC02] transition-all duration-300"
                      style={{ height: `${incH}%` }}
                    />
                    <div
                      className="w-1/2 max-w-[7px] rounded-t-sm bg-[#FF9600] transition-all duration-300"
                      style={{ height: `${expH}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1.5 font-mono text-[10px] ${
                      isSelected
                        ? 'font-extrabold text-[#14232B] dark:text-white'
                        : showLabel
                          ? 'font-bold text-[#6E8A98] dark:text-[#7894A3]'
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
      <section className="rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white p-5 shadow-xs sm:p-6 dark:border-[#2C4451] dark:bg-[#1B2C35]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-[#CE82FF]/20 dark:text-[#D99BFF]">
              <PieChart className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[15.5px] font-extrabold text-[#14232B] dark:text-white">
              Distribusi Pengeluaran
            </h2>
          </div>

          <div className="inline-flex rounded-2xl border-2 border-[#D4E3DB] bg-[#E8F1EC] p-0.5 text-[12px] font-extrabold dark:border-[#2A404D] dark:bg-[#142229]">
            <button
              type="button"
              onClick={() => setDoughnutMode('category')}
              className={`rounded-xl px-3 py-1 transition-colors cursor-pointer ${
                doughnutMode === 'category'
                  ? 'bg-white text-[#14232B] shadow-2xs dark:bg-[#233845] dark:text-white'
                  : 'text-[#526E7A] hover:text-[#14232B] dark:text-[#7894A3] dark:hover:text-white'
              }`}
            >
              Per Kategori
            </button>
            <button
              type="button"
              onClick={() => setDoughnutMode('compare')}
              className={`rounded-xl px-3 py-1 transition-colors cursor-pointer ${
                doughnutMode === 'compare'
                  ? 'bg-white text-[#14232B] shadow-2xs dark:bg-[#233845] dark:text-white'
                  : 'text-[#526E7A] hover:text-[#14232B] dark:text-[#7894A3] dark:hover:text-white'
              }`}
            >
              Hari Ini vs Kemarin
            </button>
          </div>
        </div>

        {doughnutTotal === 0 ? (
          <p className="mt-5 rounded-2xl border-2 border-dashed border-[#CFE0D7] py-8 text-center text-[13px] font-bold text-[#6E8A98] dark:border-[#2B4350] dark:text-[#7894A3]">
            {doughnutMode === 'compare'
              ? 'Belum ada pengeluaran hari ini maupun kemarin.'
              : 'Belum ada pengeluaran tercatat pada bulan ini.'}
          </p>
        ) : (
          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            {/* Crisp SVG Doughnut */}
            <div className="relative flex h-42 w-42 shrink-0 items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={ringR}
                  fill="none"
                  strokeWidth="19"
                  className="stroke-[#E3EFE8] dark:stroke-[#243843]"
                />
                {renderedArcs.map((arc) => (
                  <circle
                    key={arc.label}
                    cx="70"
                    cy="70"
                    r={ringR}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth="19"
                    strokeDasharray={`${arc.length} ${ringC}`}
                    strokeDashoffset={arc.offset}
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6E8A98] dark:text-[#8CA8B7]">
                  Total
                </span>
                <span className="mt-0.5 font-mono text-[12px] font-extrabold text-[#14232B] dark:text-white">
                  {formatRupiah(doughnutTotal)}
                </span>
              </div>
            </div>

            {/* Clean Color Legend */}
            <ul className="w-full flex-1 space-y-2.5">
              {doughnutSlices.map((slice) => (
                <li
                  key={slice.label}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F5FAF7] px-3 py-2 dark:bg-[#142229]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate text-[13.5px] font-extrabold text-[#1D323D] dark:text-[#E8F1F5]">
                      {slice.label}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[12.5px]">
                    <span className="font-extrabold text-[#14232B] dark:text-white">
                      {formatRupiah(slice.value)}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#44616E] ring-1 ring-[#D4E3DB] dark:bg-[#1B2C35] dark:text-[#9CB3BF] dark:ring-[#2C4451]">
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
