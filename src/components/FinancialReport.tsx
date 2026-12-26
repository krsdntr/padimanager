import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { VARIETIES } from '../data/knowledgeBase';
import { Transaction, TransactionType, TransactionCategory } from '../types';
import { buildTransactionsCsv, buildWhatsAppSummary } from '../lib/financeExport';
import { useScrollLock } from '../lib/useScrollLock';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  DollarSign,
  Activity,
  X,
  Pencil,
  Download,
  Share2,
  Check,
} from 'lucide-react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const UNIT_SUGGESTIONS = ['kg', 'sak', 'liter', 'botol', 'HOK', 'paket'];

export default function FinancialReport() {
  const {
    cycles,
    transactions,
    activeCycle,
    pendingFinanceDraft,
    setPendingFinanceDraft,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [filterCycleId, setFilterCycleId] = useState<string>(activeCycle?.id || 'all');
  const [copiedWa, setCopiedWa] = useState(false);

  const [formData, setFormData] = useState({
    cycle_id: activeCycle?.id || '',
    task_id: '' as string,
    date: format(new Date(), 'yyyy-MM-dd'),
    type: 'expense' as TransactionType,
    category: 'operasional' as TransactionCategory,
    quantity: '',
    unit: 'kg',
    unit_price: '',
    amount: '',
    description: '',
  });

  // Consume pending draft triggered from Dashboard / Timeline
  useEffect(() => {
    if (pendingFinanceDraft) {
      setEditingTx(null);
      setFormData({
        cycle_id: pendingFinanceDraft.cycle_id || activeCycle?.id || '',
        task_id: pendingFinanceDraft.task_id || '',
        date: format(new Date(), 'yyyy-MM-dd'),
        type: pendingFinanceDraft.type,
        category: pendingFinanceDraft.category,
        quantity:
          pendingFinanceDraft.quantity !== undefined
            ? String(pendingFinanceDraft.quantity)
            : '',
        unit: pendingFinanceDraft.unit || 'kg',
        unit_price:
          pendingFinanceDraft.unit_price !== undefined
            ? String(pendingFinanceDraft.unit_price)
            : '',
        amount:
          pendingFinanceDraft.amount !== undefined
            ? String(pendingFinanceDraft.amount)
            : '',
        description: pendingFinanceDraft.description,
      });
      if (pendingFinanceDraft.cycle_id) {
        setFilterCycleId(pendingFinanceDraft.cycle_id);
      }
      setIsAdding(true);
      setPendingFinanceDraft(null);
    }
  }, [pendingFinanceDraft, activeCycle, setPendingFinanceDraft]);

  const closeTxModal = () => {
    setIsAdding(false);
    setEditingTx(null);
  };

  useScrollLock(isAdding, closeTxModal);

  const categories: { value: TransactionCategory; label: string }[] = [
    { value: 'benih', label: 'Benih' },
    { value: 'pupuk', label: 'Pupuk' },
    { value: 'pestisida', label: 'Pestisida' },
    { value: 'tenaga_kerja', label: 'Tenaga Kerja' },
    { value: 'sewa_lahan', label: 'Sewa Lahan' },
    { value: 'panen', label: 'Hasil Panen' },
    { value: 'operasional', label: 'Operasional Lainnya' },
    { value: 'lainnya', label: 'Lainnya' },
  ];

  const COLORS = [
    '#059669',
    '#3b82f6',
    '#8b5cf6',
    '#f59e0b',
    '#ef4444',
    '#10b981',
    '#6366f1',
    '#64748b',
  ];

  const varietiesMap = useMemo(() => {
    const map: Record<string, string> = {};
    VARIETIES.forEach((v) => {
      map[v.id] = v.name;
    });
    return map;
  }, []);

  const getCycleLabel = (cycleId?: string) => {
    const c = cycles.find((item) => item.id === cycleId);
    if (!c) return 'Umum';
    const vName = varietiesMap[c.variety_id] || c.variety_id;
    return c.field_name ? `${c.field_name} (${vName})` : vName;
  };

  const openNewModal = () => {
    setEditingTx(null);
    setFormData({
      cycle_id:
        filterCycleId !== 'all' ? filterCycleId : activeCycle?.id || '',
      task_id: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      type: 'expense',
      category: 'operasional',
      quantity: '',
      unit: 'kg',
      unit_price: '',
      amount: '',
      description: '',
    });
    setIsAdding(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setFormData({
      cycle_id: tx.cycle_id || '',
      task_id: tx.task_id || '',
      date: format(parseISO(tx.date), 'yyyy-MM-dd'),
      type: tx.type,
      category: tx.category,
      quantity: tx.quantity !== undefined ? String(tx.quantity) : '',
      unit: tx.unit || 'kg',
      unit_price: tx.unit_price !== undefined ? String(tx.unit_price) : '',
      amount: String(tx.amount),
      description: tx.description,
    });
    setIsAdding(true);
  };

  // Auto-calculate amount when qty & unit_price are filled
  const handleQtyPriceChange = (field: 'quantity' | 'unit_price', val: string) => {
    const next = { ...formData, [field]: val };
    const q = parseFloat(next.quantity);
    const p = parseFloat(next.unit_price);
    if (Number.isFinite(q) && q > 0 && Number.isFinite(p) && p >= 0) {
      next.amount = String(Math.round(q * p));
    }
    setFormData(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(formData.amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 0 || formData.amount === '') return;

    const q = parseFloat(formData.quantity);
    const p = parseFloat(formData.unit_price);
    const hasQty = Number.isFinite(q) && q > 0;
    const hasPrice = Number.isFinite(p) && p >= 0 && formData.unit_price !== '';

    const payload = {
      cycle_id: formData.cycle_id || undefined,
      task_id: formData.task_id || undefined,
      date: parseISO(formData.date).toISOString(),
      type: formData.type,
      category: formData.category,
      amount: Math.round(numericAmount),
      description: formData.description.trim(),
      quantity: hasQty ? q : undefined,
      unit: hasQty ? formData.unit.trim() || undefined : undefined,
      unit_price: hasPrice ? Math.round(p) : undefined,
    };

    if (editingTx) {
      await updateTransaction({ ...payload, id: editingTx.id });
    } else {
      await addTransaction(payload);
    }

    setIsAdding(false);
    setEditingTx(null);
  };

  const filteredTransactions = useMemo(() => {
    if (filterCycleId === 'all') return transactions;
    return transactions.filter((t) => t.cycle_id === filterCycleId);
  }, [transactions, filterCycleId]);

  const { totalIncome, totalExpense, netProfit, roi, expenseByCategory } = useMemo(() => {
    let income = 0;
    let expense = 0;
    const categoryTotals: Record<string, number> = {};

    filteredTransactions.forEach((t) => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    const profit = income - expense;
    const returnOnInvestment = expense > 0 ? (profit / expense) * 100 : 0;

    const pieData = Object.entries(categoryTotals)
      .map(([key, value]) => ({
        name: categories.find((c) => c.value === key)?.label || key,
        value,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      totalIncome: income,
      totalExpense: expense,
      netProfit: profit,
      roi: returnOnInvestment,
      expenseByCategory: pieData,
    };
  }, [filteredTransactions]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) return;
    const csv = buildTransactionsCsv(filteredTransactions, cycles, varietiesMap);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `keuangan_padimanager_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyWhatsApp = async () => {
    const selectedCycle = cycles.find((c) => c.id === filterCycleId);
    const title =
      filterCycleId === 'all' ? 'Semua Siklus' : getCycleLabel(filterCycleId);
    const yieldKg = selectedCycle?.actual_yield_kg;
    const hppPerKg =
      yieldKg && yieldKg > 0 && totalExpense > 0
        ? totalExpense / yieldKg
        : undefined;

    const summary = buildWhatsAppSummary({
      title,
      totalIncome,
      totalExpense,
      netProfit,
      roi,
      topExpenses: expenseByCategory,
      yieldKg,
      hppPerKg,
      fieldAreaHa: selectedCycle?.field_area,
    });

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2500);
    } catch {
      window.prompt('Salin ringkasan berikut untuk WhatsApp:', summary);
    }
  };

  const sortedTransactions = [...filteredTransactions].sort(
    (a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()
  );

  const barData = [
    { name: 'Pemasukan', amount: totalIncome, fill: '#059669' },
    { name: 'Pengeluaran', amount: totalExpense, fill: '#ef4444' },
  ];

  const sortedCycles = useMemo(
    () =>
      [...cycles].sort(
        (a, b) => parseISO(b.start_date).getTime() - parseISO(a.start_date).getTime()
      ),
    [cycles]
  );

  return (
    <div className="p-6">
      <header className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Laporan Keuangan</h1>
          <p className="text-sm text-stone-500">
            Pantau arus kas, rincian biaya, dan profitabilitas pertanian Anda.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
          <select
            value={filterCycleId}
            onChange={(e) => setFilterCycleId(e.target.value)}
            className="h-10 w-full sm:w-auto sm:min-w-[210px] sm:max-w-[260px] rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium text-stone-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="all">Semua Siklus</option>
            {sortedCycles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.field_name ? `${c.field_name} - ` : ''}
                {varietiesMap[c.variety_id] || c.variety_id} ({format(parseISO(c.start_date), 'MMM yy', { locale: id })})
                {c.status === 'active' ? ' • Aktif' : c.status === 'aborted' ? ' • Gagal' : ''}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-[auto_auto_1fr] sm:flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              disabled={filteredTransactions.length === 0}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              title="Ekspor CSV (Excel)"
            >
              <Download size={15} className="text-emerald-600" /> CSV
            </button>
            <button
              onClick={() => void handleCopyWhatsApp()}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
              title="Salin ringkasan untuk WhatsApp"
            >
              {copiedWa ? (
                <>
                  <Check size={15} className="text-emerald-600" /> Tersalin
                </>
              ) : (
                <>
                  <Share2 size={15} className="text-emerald-600" /> WA
                </>
              )}
            </button>
            <button
              onClick={openNewModal}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-emerald-700 shadow-sm whitespace-nowrap"
            >
              <Plus size={17} />
              <span>Tambah Transaksi</span>
            </button>
          </div>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp size={20} />
            </div>
            <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
              Pemasukan
            </h3>
          </div>
          <p className="text-xl font-bold text-stone-900">{formatCurrency(totalIncome)}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <TrendingDown size={20} />
            </div>
            <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
              Pengeluaran
            </h3>
          </div>
          <p className="text-xl font-bold text-stone-900">{formatCurrency(totalExpense)}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Wallet size={20} />
            </div>
            <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
              Laba Bersih
            </h3>
          </div>
          <p
            className={`text-xl font-bold ${
              netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            {formatCurrency(netProfit)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Activity size={20} />
            </div>
            <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
              ROI (Return)
            </h3>
          </div>
          <p
            className={`text-xl font-bold ${
              roi >= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            {roi.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Charts */}
      {filteredTransactions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
            <h3 className="text-sm font-bold text-stone-900 mb-6">Arus Kas</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#78716c', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#78716c', fontSize: 12 }}
                    tickFormatter={(value) => `Rp ${value / 1000}k`}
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
                  <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={60} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
            <h3 className="text-sm font-bold text-stone-900 mb-6">
              Pengeluaran per Kategori
            </h3>
            {expenseByCategory.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={expenseByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {expenseByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        borderRadius: '12px',
                        border: 'none',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-stone-400 text-sm">
                Belum ada data pengeluaran.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Transaction Modal */}
      {isAdding && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4 overscroll-contain"
          onClick={closeTxModal}
        >
          <div
            className="w-full max-w-md rounded-[28px] bg-white shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3.5 bg-white border-b border-stone-100 shrink-0">
              <h2 className="text-lg sm:text-xl font-bold text-stone-900">
                {editingTx ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}
              </h2>
              <button
                onClick={closeTxModal}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 transition-colors hover:bg-stone-200"
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={handleSubmit}
              className="space-y-4 px-5 py-4 overflow-y-auto overscroll-contain scrollbar-hide flex-1"
            >
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Siklus / Petak
                </label>
                <select
                  value={formData.cycle_id}
                  onChange={(e) => setFormData({ ...formData, cycle_id: e.target.value })}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">Umum (Tanpa Siklus)</option>
                  {sortedCycles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.field_name ? `${c.field_name} - ` : ''}
                      {varietiesMap[c.variety_id] || c.variety_id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    Jenis
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value as TransactionType })
                    }
                    className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="expense">Pengeluaran</option>
                    <option value="income">Pemasukan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Kategori
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value as TransactionCategory,
                    })
                  }
                  className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Qty × Unit Price */}
              <div className="rounded-2xl bg-stone-50 p-3 border border-stone-200 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  Rincian Qty × Harga Satuan (Opsional)
                </p>
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Qty"
                    value={formData.quantity}
                    onChange={(e) => handleQtyPriceChange('quantity', e.target.value)}
                    className="col-span-3 h-10 rounded-xl border border-stone-200 bg-white px-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="col-span-4 h-10 rounded-xl border border-stone-200 bg-white px-2 text-sm focus:border-emerald-500 focus:outline-none"
                  >
                    {UNIT_SUGGESTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    placeholder="Rp/unit"
                    value={formData.unit_price}
                    onChange={(e) => handleQtyPriceChange('unit_price', e.target.value)}
                    className="col-span-5 h-10 rounded-xl border border-stone-200 bg-white px-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Nominal Total (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Contoh: 500000"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm font-bold focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Keterangan
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Beli pupuk Urea subsidi 4 sak"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="pt-1 pb-1">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
                >
                  {editingTx ? 'Simpan Perubahan' : 'Simpan Transaksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-stone-900">Riwayat Transaksi</h2>
          <span className="text-xs font-medium text-stone-400">
            {sortedTransactions.length} catatan
          </span>
        </div>

        {sortedTransactions.length === 0 ? (
          <div className="p-8 text-center text-stone-500">
            <DollarSign size={48} className="mx-auto mb-4 text-stone-300" />
            <p>Belum ada data transaksi keuangan untuk filter ini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500">
                <tr>
                  <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs">
                    Tanggal
                  </th>
                  <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs">
                    Keterangan
                  </th>
                  <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs">
                    Kategori
                  </th>
                  <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-right">
                    Pemasukan
                  </th>
                  <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-right">
                    Pengeluaran
                  </th>
                  <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-xs text-center">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sortedTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-stone-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-stone-600 whitespace-nowrap">
                      {format(parseISO(t.date), 'd MMM yyyy', { locale: id })}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-stone-900">{t.description}</p>
                      <div className="flex items-center gap-2 text-[11px] text-stone-400 mt-0.5 flex-wrap">
                        {filterCycleId === 'all' && <span>{getCycleLabel(t.cycle_id)}</span>}
                        {t.quantity !== undefined && t.unit_price !== undefined && (
                          <span className="font-medium text-stone-500">
                            {t.quantity} {t.unit || 'unit'} × {formatCurrency(t.unit_price)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="bg-stone-100 text-stone-600 px-2.5 py-1 rounded-md text-xs font-medium capitalize whitespace-nowrap">
                        {t.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-emerald-600 whitespace-nowrap">
                      {t.type === 'income' ? formatCurrency(t.amount) : '-'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-red-600 whitespace-nowrap">
                      {t.type === 'expense' ? formatCurrency(t.amount) : '-'}
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(t)}
                          className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Edit Transaksi"
                          aria-label="Edit Transaksi"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Hapus transaksi ini?')) {
                              void deleteTransaction(t.id);
                            }
                          }}
                          className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Transaksi"
                          aria-label="Hapus Transaksi"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
