import React, { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { VARIETIES } from '../data/knowledgeBase';
import { computeCycleAnalytics, generateDynamicInsights } from '../lib/analyticsUtils';
import { formatAreaDisplay } from '../lib/agronomyUtils';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  BarChart2,
  Scale,
  Tag,
  Trash2,
  Info,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

export default function YieldAnalytics() {
  const { cycles, transactions, allTasks, deleteCycle } = useStore();

  const analyticsData = useMemo(() => {
    return cycles
      .map((cycle) => {
        const variety = VARIETIES.find((v) => v.id === cycle.variety_id);
        return computeCycleAnalytics(cycle, transactions, allTasks, variety);
      })
      .sort(
        (a, b) =>
          parseISO(b.cycle.start_date).getTime() - parseISO(a.cycle.start_date).getTime()
      );
  }, [cycles, transactions, allTasks]);

  const insights = useMemo(() => generateDynamicInsights(analyticsData), [analyticsData]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const chartData = analyticsData
    .map((item) => ({
      name: `${item.displayName} (${format(parseISO(item.cycle.start_date), 'MMM yy')})`,
      Pemasukan: item.income,
      Pengeluaran: item.expense,
      Profit: item.profit,
    }))
    .reverse();

  const averageRoi =
    analyticsData.length > 0
      ? analyticsData.reduce((acc, curr) => acc + curr.roi, 0) / analyticsData.length
      : 0;

  const averageProfit =
    analyticsData.length > 0
      ? analyticsData.reduce((acc, curr) => acc + curr.profit, 0) / analyticsData.length
      : 0;

  const yieldItems = analyticsData.filter((i) => i.yieldTonPerHa !== null);
  const averageYieldTonHa =
    yieldItems.length > 0
      ? yieldItems.reduce((acc, curr) => acc + (curr.yieldTonPerHa || 0), 0) /
        yieldItems.length
      : null;

  const hppItems = analyticsData.filter((i) => i.hppPerKg !== null);
  const averageHppPerKg =
    hppItems.length > 0
      ? hppItems.reduce((acc, curr) => acc + (curr.hppPerKg || 0), 0) / hppItems.length
      : null;

  const handleDeleteCycle = async (cycleId: string, label: string) => {
    if (
      window.confirm(
        `Hapus siklus "${label}"? Semua jadwal tugas terkait akan dihapus, sementara transaksi keuangan tetap disimpan sebagai Umum.`
      )
    ) {
      await deleteCycle(cycleId);
    }
  };

  const statusBadge = (status: string) => {
    if (status === 'active') return 'bg-blue-100 text-blue-700';
    if (status === 'aborted') return 'bg-red-100 text-red-700';
    return 'bg-emerald-100 text-emerald-700';
  };

  const statusLabel = (status: string) => {
    if (status === 'active') return 'Berjalan';
    if (status === 'aborted') return 'Gagal';
    return 'Panen';
  };

  return (
    <div className="p-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900">Analisis & Evaluasi Panen</h1>
        <p className="text-sm text-stone-500">
          Produktivitas aktual (ton/Ha), titik impas HPP/kg, dan evaluasi berbasis data.
        </p>
      </header>

      {analyticsData.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-100 p-8 text-center shadow-sm">
          <BarChart2 size={48} className="mx-auto mb-4 text-stone-300" />
          <h3 className="text-lg font-bold text-stone-900 mb-2">Belum Ada Data Siklus</h3>
          <p className="text-stone-500">
            Tambahkan siklus tanam dan catat transaksi keuangan untuk melihat analisis panen.
          </p>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                <BarChart2 size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Total Siklus
                </p>
                <p className="text-xl font-bold text-stone-900">{analyticsData.length}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                <Scale size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Rata-rata Hasil
                </p>
                <p className="text-lg font-bold text-stone-900 truncate">
                  {averageYieldTonHa !== null
                    ? `${averageYieldTonHa.toFixed(2)} t/Ha`
                    : '-'}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl shrink-0">
                <Tag size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Rata-rata HPP/kg
                </p>
                <p className="text-lg font-bold text-stone-900 truncate">
                  {averageHppPerKg !== null ? formatCurrency(averageHppPerKg) : '-'}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                <CheckCircle size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Rata-rata Profit
                </p>
                <p
                  className={`text-base font-bold truncate ${
                    averageProfit >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {formatCurrency(averageProfit)}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex items-center gap-3">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  averageRoi >= 0
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-red-50 text-red-600'
                }`}
              >
                {averageRoi >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Rata-rata ROI
                </p>
                <p
                  className={`text-xl font-bold ${
                    averageRoi >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {averageRoi.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 mb-8">
            {/* Chart */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-stone-900 mb-6">
                Perbandingan Kinerja Antar Siklus
              </h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 0, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#78716c', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#78716c', fontSize: 11 }}
                      tickFormatter={(value) => `Rp${value / 1000}k`}
                    />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      cursor={{ fill: '#f5f5f4' }}
                      contentStyle={{
                        borderRadius: '12px',
                        border: 'none',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      }}
                    />
                    <Bar dataKey="Pemasukan" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={50} />
                    <Bar
                      dataKey="Pengeluaran"
                      fill="#ef4444"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={50}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Dynamic Insights */}
            <div className="bg-stone-50 rounded-2xl border border-stone-200 p-6">
              <div className="flex items-center gap-2 mb-4 text-stone-800">
                <AlertCircle size={20} className="text-emerald-600" />
                <h3 className="font-bold text-sm">Evaluasi Otomatis Berbasis Data</h3>
              </div>

              {insights.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {insights.map((insight) => {
                    const style =
                      insight.severity === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : insight.severity === 'warning'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : insight.severity === 'danger'
                        ? 'bg-red-50 border-red-200 text-red-900'
                        : 'bg-white border-stone-200 text-stone-800';
                    const Icon =
                      insight.severity === 'success'
                        ? CheckCircle
                        : insight.severity === 'warning' || insight.severity === 'danger'
                        ? AlertTriangle
                        : Info;
                    return (
                      <div key={insight.id} className={`p-4 rounded-xl border ${style}`}>
                        <h4 className="flex items-center gap-1.5 text-xs font-bold mb-1">
                          <Icon size={14} className="shrink-0" />
                          {insight.title}
                        </h4>
                        <p className="text-xs opacity-90 leading-relaxed">{insight.message}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-stone-500">
                  Catat transaksi keuangan dan hasil panen untuk mendapatkan evaluasi otomatis.
                </p>
              )}
            </div>
          </div>

          {/* Cycles Details Table */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-900">Rincian Per Siklus</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 text-stone-500">
                  <tr>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs">
                      Petak & Varietas
                    </th>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs">
                      Status
                    </th>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs">
                      Hasil Aktual
                    </th>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-right">
                      HPP / kg
                    </th>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-right">
                      Biaya (HPP)
                    </th>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-right">
                      Pendapatan
                    </th>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-right">
                      ROI
                    </th>
                    <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-center">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {analyticsData.map((item) => (
                    <tr key={item.cycle.id} className="hover:bg-stone-50/50 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="font-bold text-stone-900">{item.displayName}</p>
                        <p className="text-xs text-stone-500">
                          {format(parseISO(item.cycle.start_date), 'd MMM yyyy', { locale: id })} •{' '}
                          {formatAreaDisplay(
                            item.cycle.field_area,
                            item.cycle.area_input_value,
                            item.cycle.area_input_unit
                          )}
                        </p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs font-medium ${statusBadge(
                            item.cycle.status
                          )}`}
                        >
                          {statusLabel(item.cycle.status)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs whitespace-nowrap">
                        {item.yieldKg !== null ? (
                          <div>
                            <p className="font-bold text-stone-900">
                              {item.yieldTonPerHa?.toFixed(2)} ton/Ha
                            </p>
                            <p className="text-stone-500">
                              {item.yieldKg.toLocaleString('id-ID')} kg {item.cycle.grain_type || ''}
                            </p>
                          </div>
                        ) : (
                          <span className="text-stone-400">
                            Potensi {item.yieldPotential}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right text-xs whitespace-nowrap">
                        {item.hppPerKg !== null ? (
                          <span className="font-bold text-stone-900">
                            {formatCurrency(item.hppPerKg)}
                          </span>
                        ) : item.estimatedHppPerKg !== null ? (
                          <span className="text-stone-400" title="Proyeksi konservatif 6 ton/Ha">
                            Est. {formatCurrency(item.estimatedHppPerKg)}
                          </span>
                        ) : (
                          <span className="text-stone-300">-</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right font-medium text-red-600 whitespace-nowrap">
                        {formatCurrency(item.expense)}
                      </td>
                      <td className="px-5 py-4 text-right font-medium text-emerald-600 whitespace-nowrap">
                        {formatCurrency(item.income)}
                      </td>
                      <td className="px-5 py-4 text-right font-bold whitespace-nowrap">
                        <span className={item.roi >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                          {item.roi.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => void handleDeleteCycle(item.cycle.id, item.displayName)}
                          className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Siklus"
                          aria-label="Hapus Siklus"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
