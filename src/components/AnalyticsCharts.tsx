import { useEffect, useMemo, useState } from 'react';
import { BarChart3, PieChart } from 'lucide-react';
import { formatRupiah, type DashboardSummary } from '../../lib/finance.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import { localizeCategoryName } from '../i18n';
import { CHART_PALETTE } from '../utils/categoryTheme';

interface AnalyticsChartsProps {
  summary: DashboardSummary;
}

export default function AnalyticsCharts({ summary }: AnalyticsChartsProps) {
  const { lang, t } = useLanguage();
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
          label: t.charts.todayExpenseLabel,
          value: todayAbs,
          pct: Math.round((todayAbs / total) * 100),
          color: '#2F7D12',
        },
        {
          label: t.charts.yesterdayExpenseLabel,
          value: yesterdayAbs,
          pct: Math.round((yesterdayAbs / total) * 100),
          color: '#EA6A12',
        },
      ].filter((s) => s.value > 0);
    }

    return summary.expenseByCategory.map((cat, idx) => ({
      label: localizeCategoryName(cat.name, lang),
      value: cat.total,
      pct: cat.percentage,
      color: CHART_PALETTE[idx % CHART_PALETTE.length],
    }));
  }, [doughnutMode, summary, lang, t]);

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
      {/* 1. Interactive Daily Bar Chart */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:p-6 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-[#2F7D12] dark:text-[#9FE870]" />
              <h2 className="text-[15.5px] font-extrabold text-[#1C1F1D] dark:text-white">
                {t.charts.dailyTitle}
              </h2>
            </div>
            <p className="mt-1 text-[12px] font-semibold text-[#757872] dark:text-[#969B9E]">
              {t.charts.dailySubtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 text-[12px] font-extrabold">
            <span className="inline-flex items-center gap-1.5 text-[#2F7D12] dark:text-[#9FE870]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#2F7D12] dark:bg-[#9FE870]" />
              {t.common.income}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#C2540A] dark:text-[#F59E56]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#EA6A12]" />
              {t.common.expense}
            </span>
          </div>
        </div>

        {/* Live hover readout pill */}
        <div className="mt-3.5 flex min-h-[38px] flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAE4D8] bg-[#F8F5EE] px-3.5 py-2 text-[12.5px] dark:border-[#2A2D2F] dark:bg-[#16181A]">
          {activeDayPoint ? (
            <>
              <span className="font-mono font-extrabold text-[#1C1F1D] dark:text-white">
                {t.charts.datePrefix(activeDayPoint.date)}
              </span>
              <div className="flex items-center gap-3 font-mono font-extrabold">
                <span className="text-[#2F7D12] dark:text-[#9FE870]">
                  +{formatRupiah(activeDayPoint.pemasukan)}
                </span>
                <span className="text-[#C2540A] dark:text-[#F59E56]">
                  -{formatRupiah(activeDayPoint.pengeluaran)}
                </span>
              </div>
            </>
          ) : (
            <>
              <span className="font-bold text-[#5C615D] dark:text-[#969B9E]">
                {t.charts.monthEndingBalance}
              </span>
              <span
                className={`font-mono text-[14px] font-extrabold ${
                  summary.totalSaldoAkhir >= 0
                    ? 'text-[#2F7D12] dark:text-[#9FE870]'
                    : 'text-[#DC2626] dark:text-[#F87171]'
                }`}
              >
                {formatRupiah(summary.totalSaldoAkhir)}
              </span>
            </>
          )}
        </div>

        {/* Bar chart canvas */}
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="flex h-44 min-w-[460px] items-end gap-1 border-b border-[#E5DED2] px-1 pt-3 dark:border-[#2E3235]">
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
                  className={`group flex h-full flex-1 flex-col items-center justify-end rounded-t-md pt-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFEAE0] dark:bg-[#272B2E]'
                      : 'hover:bg-[#F8F5EE] dark:hover:bg-[#232628]'
                  }`}
                >
                  <div className="flex h-full w-full items-end justify-center gap-[2px] px-[1px]">
                    <div
                      className="w-1/2 max-w-[7px] rounded-t-xs bg-[#2F7D12] transition-all duration-300 dark:bg-[#9FE870]"
                      style={{ height: `${incH}%` }}
                    />
                    <div
                      className="w-1/2 max-w-[7px] rounded-t-xs bg-[#EA6A12] transition-all duration-300"
                      style={{ height: `${expH}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1.5 font-mono text-[10px] ${
                      isSelected
                        ? 'font-extrabold text-[#1C1F1D] dark:text-white'
                        : showLabel
                          ? 'font-bold text-[#8A8F8A] dark:text-[#7A8084]'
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

      {/* 2. Interactive Doughnut Chart */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:p-6 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PieChart className="h-4.5 w-4.5 text-[#5C615D] dark:text-[#9BA0A3]" />
            <h2 className="text-[15.5px] font-extrabold text-[#1C1F1D] dark:text-white">
              {t.charts.distributionTitle}
            </h2>
          </div>

          <div className="inline-flex rounded-xl border border-[#DFD8CA] bg-[#EAE4D8] p-0.5 text-[12px] font-extrabold dark:border-[#2C2F31] dark:bg-[#151718]">
            <button
              type="button"
              onClick={() => setDoughnutMode('category')}
              className={`rounded-lg px-3 py-1 transition-colors cursor-pointer ${
                doughnutMode === 'category'
                  ? 'bg-white text-[#1C1F1D] shadow-2xs dark:bg-[#26292B] dark:text-white'
                  : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
              }`}
            >
              {t.charts.byCategory}
            </button>
            <button
              type="button"
              onClick={() => setDoughnutMode('compare')}
              className={`rounded-lg px-3 py-1 transition-colors cursor-pointer ${
                doughnutMode === 'compare'
                  ? 'bg-white text-[#1C1F1D] shadow-2xs dark:bg-[#26292B] dark:text-white'
                  : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
              }`}
            >
              {t.charts.todayVsYesterday}
            </button>
          </div>
        </div>

        {doughnutTotal === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#DCD4C6] py-8 text-center text-[13px] font-bold text-[#757872] dark:border-[#323639] dark:text-[#8E9396]">
            {doughnutMode === 'compare' ? t.charts.emptyCompare : t.charts.emptyMonth}
          </p>
        ) : (
          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={ringR}
                  fill="none"
                  strokeWidth="19"
                  className="stroke-[#EAE4D8] dark:stroke-[#2A2D2F]"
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
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#757872] dark:text-[#969B9E]">
                  {t.charts.totalLabel}
                </span>
                <span className="mt-0.5 font-mono text-[12px] font-extrabold text-[#1C1F1D] dark:text-white">
                  {formatRupiah(doughnutTotal)}
                </span>
              </div>
            </div>

            <ul className="w-full flex-1 space-y-2">
              {doughnutSlices.map((slice) => (
                <li
                  key={slice.label}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F5EE] px-3 py-2 dark:bg-[#16181A]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate text-[13.5px] font-extrabold text-[#1C1F1D] dark:text-[#ECEFEE]">
                      {slice.label}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[12.5px]">
                    <span className="font-extrabold text-[#1C1F1D] dark:text-white">
                      {formatRupiah(slice.value)}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#5C615D] ring-1 ring-[#E2DACB] dark:bg-[#1E2022] dark:text-[#A4A9AC] dark:ring-[#323639]">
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
