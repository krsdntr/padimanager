import React, { useMemo, useState } from 'react';
import {
  Droplets,
  Palette,
  Handshake,
  Share2,
  Check,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { AreaUnit } from '../types';
import { AREA_UNIT_OPTIONS, convertAreaToHa } from '../lib/agronomyUtils';
import {
  BWD_SCALES,
  PROFIT_SHARE_PRESETS,
  buildProfitShareWhatsAppText,
  calculateProfitSharing,
  calculateSprayMix,
  getBwdRecommendation,
} from '../lib/fieldToolsUtils';

type ToolTab = 'spray' | 'bwd' | 'share';

export default function FieldTools() {
  const { activeCycle, transactions } = useStore();
  const [tab, setTab] = useState<ToolTab>('spray');

  // Shared area state prefilled from activeCycle
  const [areaVal, setAreaVal] = useState<string>(
    activeCycle ? String(activeCycle.area_input_value ?? activeCycle.field_area) : '1'
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(activeCycle?.area_input_unit || 'ha');

  const areaHa = useMemo(
    () => convertAreaToHa(parseFloat(areaVal), areaUnit),
    [areaVal, areaUnit]
  );

  // Spray calculator state
  const [tankSize, setTankSize] = useState('16');
  const [sprayVolPerHa, setSprayVolPerHa] = useState('320');
  const [dosageMode, setDosageMode] = useState<'per_liter' | 'per_tank' | 'per_ha'>('per_tank');
  const [dosageValue, setDosageValue] = useState('25');
  const [dosageUnit, setDosageUnit] = useState<'ml' | 'gram'>('ml');

  const sprayResult = useMemo(
    () =>
      calculateSprayMix({
        areaHa,
        tankSizeLiters: parseFloat(tankSize),
        sprayVolumePerHa: parseFloat(sprayVolPerHa),
        dosageMode,
        dosageValue: parseFloat(dosageValue),
        dosageUnit,
      }),
    [areaHa, tankSize, sprayVolPerHa, dosageMode, dosageValue, dosageUnit]
  );

  // BWD state
  const [bwdScale, setBwdScale] = useState<2 | 3 | 4 | 5>(3);
  const [targetYield, setTargetYield] = useState<'standard' | 'high'>('standard');

  const bwdRec = useMemo(
    () => getBwdRecommendation(bwdScale, areaHa, targetYield),
    [bwdScale, areaHa, targetYield]
  );

  // Profit share state (prefill from active cycle finance if available)
  const activeTotals = useMemo(() => {
    if (!activeCycle) return { income: 0, expense: 0 };
    return transactions
      .filter((t) => t.cycle_id === activeCycle.id)
      .reduce(
        (acc, t) => {
          if (t.type === 'income') acc.income += t.amount;
          else acc.expense += t.amount;
          return acc;
        },
        { income: 0, expense: 0 }
      );
  }, [activeCycle, transactions]);

  const [presetId, setPresetId] = useState(PROFIT_SHARE_PRESETS[0].id);
  const [ownerPercent, setOwnerPercent] = useState('50');
  const [grossIncome, setGrossIncome] = useState(
    activeTotals.income > 0 ? String(activeTotals.income) : '35000000'
  );
  const [prodCost, setProdCost] = useState(
    activeTotals.expense > 0 ? String(activeTotals.expense) : '12000000'
  );
  const [deductFirst, setDeductFirst] = useState(true);
  const [grainPrice, setGrainPrice] = useState('6200');
  const [copiedWa, setCopiedWa] = useState(false);

  const shareResult = useMemo(
    () =>
      calculateProfitSharing({
        grossIncome: parseFloat(grossIncome),
        productionCost: parseFloat(prodCost),
        ownerPercent: parseFloat(ownerPercent),
        deductCostFirst: deductFirst,
        grainPricePerKg: parseFloat(grainPrice),
      }),
    [grossIncome, prodCost, ownerPercent, deductFirst, grainPrice]
  );

  const formatRp = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(val);

  const handleCopyShareWa = async () => {
    const presetLabel =
      PROFIT_SHARE_PRESETS.find((p) => p.id === presetId)?.label ||
      `Kustom (${ownerPercent}% : ${(100 - Number(ownerPercent)).toFixed(1)}%)`;
    const text = buildProfitShareWhatsAppText({
      schemeLabel: presetLabel,
      grossIncome: parseFloat(grossIncome) || 0,
      productionCost: parseFloat(prodCost) || 0,
      deductCostFirst: deductFirst,
      result: shareResult,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2500);
    } catch {
      window.prompt('Salin perhitungan bagi hasil:', text);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-tool Switcher */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-stone-100 p-1">
        <button
          onClick={() => setTab('spray')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
            tab === 'spray'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-stone-500 hover:text-stone-700'
          }`}
        >
          <Droplets size={14} /> Semprot
        </button>
        <button
          onClick={() => setTab('bwd')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
            tab === 'bwd'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-stone-500 hover:text-stone-700'
          }`}
        >
          <Palette size={14} /> BWD
        </button>
        <button
          onClick={() => setTab('share')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
            tab === 'share'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-stone-500 hover:text-stone-700'
          }`}
        >
          <Handshake size={14} /> Bagi Hasil
        </button>
      </div>

      {/* Spray Calculator */}
      {tab === 'spray' && (
        <div className="rounded-2xl bg-white border border-stone-100 p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-base font-bold text-stone-900">Kalkulator Tangki Semprot</h2>
            <p className="text-xs text-stone-500">
              Hitung kebutuhan air, jumlah tangki, dan takaran obat sesuai luas lahan Anda.
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2">
            <div className="col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Luas Lahan
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={areaVal}
                onChange={(e) => setAreaVal(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div className="col-span-3">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Satuan (={areaHa} Ha)
              </label>
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
              >
                {Object.entries(AREA_UNIT_OPTIONS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Volume Tangki (Liter)
              </label>
              <input
                type="number"
                min="1"
                value={tankSize}
                onChange={(e) => setTankSize(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Air / Ha (Liter)
              </label>
              <input
                type="number"
                min="50"
                value={sprayVolPerHa}
                onChange={(e) => setSprayVolPerHa(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Mode Dosis
              </label>
              <select
                value={dosageMode}
                onChange={(e) =>
                  setDosageMode(e.target.value as 'per_liter' | 'per_tank' | 'per_ha')
                }
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2 py-2 text-xs font-semibold"
              >
                <option value="per_tank">Per Tangki</option>
                <option value="per_liter">Per Liter</option>
                <option value="per_ha">Per Hektar</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Dosis Label
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={dosageValue}
                onChange={(e) => setDosageValue(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Satuan Obat
              </label>
              <select
                value={dosageUnit}
                onChange={(e) => setDosageUnit(e.target.value as 'ml' | 'gram')}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2 py-2 text-xs font-semibold"
              >
                <option value="ml">ml (Cair)</option>
                <option value="gram">gram (Bubuk)</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-3 border border-emerald-100">
              <p className="text-[10px] font-bold uppercase text-stone-400">Jumlah Tangki</p>
              <p className="text-xl font-black text-emerald-700">{sprayResult.totalTanks} tangki</p>
              <p className="text-[10px] text-stone-500">Total air {sprayResult.totalWaterLiters} L</p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-emerald-100">
              <p className="text-[10px] font-bold uppercase text-stone-400">Takaran / Tangki</p>
              <p className="text-xl font-black text-stone-900">
                {sprayResult.dosagePerTank} {sprayResult.unit}
              </p>
              <p className="text-[10px] text-stone-500">
                ~{sprayResult.approxCapsPerTank} tutup (10 {sprayResult.unit})
              </p>
            </div>
            <div className="col-span-2 bg-white rounded-xl p-3 border border-emerald-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-600">
                Total Kebutuhan Pestisida / Pupuk Daun
              </span>
              <span className="text-sm font-black text-emerald-800">
                {sprayResult.totalProductNeeded} {sprayResult.unit}
              </span>
            </div>
          </div>
          <p className="text-[10px] text-stone-400 leading-relaxed">
            Selalu periksa ulang dosis resmi pada label kemasan. Gunakan alat ukur gelas/sendok takar bila tersedia (estimasi 1 tutup botol standar ≈ 10 ml/gram).
          </p>
        </div>
      )}

      {/* Digital BWD */}
      {tab === 'bwd' && (
        <div className="rounded-2xl bg-white border border-stone-100 p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-base font-bold text-stone-900">Bagan Warna Daun (BWD) Digital</h2>
            <p className="text-xs text-stone-500">
              Bandingkan daun paling atas yang telah membuka penuh di bawah bayangan tubuh (hindari sinar matahari langsung).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {BWD_SCALES.map((item) => {
              const selected = bwdScale === item.scale;
              return (
                <button
                  key={item.scale}
                  onClick={() => setBwdScale(item.scale)}
                  className={`rounded-2xl border-2 p-2 transition-all text-left ${
                    selected
                      ? 'border-emerald-600 ring-2 ring-emerald-200'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div
                    className="h-16 w-full rounded-xl mb-2 shadow-inner"
                    style={{ backgroundColor: item.hex }}
                  />
                  <p className="text-xs font-bold text-stone-900">Skala {item.scale}</p>
                  <p className="text-[10px] text-stone-500 leading-tight">
                    {item.label.replace(/^Skala \d+ /, '')}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Target Hasil
              </label>
              <select
                value={targetYield}
                onChange={(e) => setTargetYield(e.target.value as 'standard' | 'high')}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold"
              >
                <option value="standard">Standar (5–6 ton/Ha)</option>
                <option value="high">Tinggi (&gt;7 ton/Ha)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Luas Lahan (Ha)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={areaVal}
                onChange={(e) => {
                  setAreaVal(e.target.value);
                  setAreaUnit('ha');
                }}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              bwdRec.status === 'berlebih'
                ? 'bg-red-50 border-red-200 text-red-900'
                : bwdRec.status === 'cukup'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                {bwdRec.status === 'cukup' ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <AlertTriangle size={16} />
                )}
                {bwdRec.title}
              </h3>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-black">
                {bwdRec.ureaPerHaKg} kg/Ha
              </span>
            </div>
            <p className="text-xs leading-relaxed opacity-90">{bwdRec.advice}</p>
            {bwdRec.ureaTotalKg > 0 && (
              <p className="text-xs font-bold pt-1 border-t border-black/10">
                Kebutuhan Urea untuk {areaHa} Ha: {bwdRec.ureaTotalKg} kg
              </p>
            )}
          </div>
          <p className="text-[10px] text-stone-400">
            Catatan: tampilan warna layar HP dapat berbeda karena kecerahan. Gunakan BWD fisik dari penyuluh (PPL) sebagai acuan utama bila tersedia.
          </p>
        </div>
      )}

      {/* Profit Sharing Calculator */}
      {tab === 'share' && (
        <div className="rounded-2xl bg-white border border-stone-100 p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-stone-900">Kalkulator Bagi Hasil Sawah</h2>
              <p className="text-xs text-stone-500">
                Hitung pembagian hasil Maro, Mertelu, Mrapat, atau skema adat setempat.
              </p>
            </div>
            <button
              onClick={() => void handleCopyShareWa()}
              className="shrink-0 flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-100"
            >
              {copiedWa ? (
                <>
                  <Check size={13} className="text-emerald-600" /> Tersalin
                </>
              ) : (
                <>
                  <Share2 size={13} className="text-emerald-600" /> WA
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PROFIT_SHARE_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setPresetId(p.id);
                  if (p.id !== 'custom') {
                    setOwnerPercent(String(p.ownerPercent));
                  }
                }}
                className={`rounded-xl border-2 p-2.5 text-left transition-all ${
                  presetId === p.id
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-stone-100 bg-stone-50 text-stone-700 hover:border-stone-200'
                }`}
              >
                <p className="text-xs font-bold">{p.label}</p>
                <p className="text-[10px] opacity-75">{p.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Hasil Panen Kotor (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={grossIncome}
                onChange={(e) => setGrossIncome(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Biaya Produksi (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={prodCost}
                onChange={(e) => setProdCost(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Bagian Pemilik (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={ownerPercent}
                onChange={(e) => {
                  setPresetId('custom');
                  setOwnerPercent(e.target.value);
                }}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Harga Gabah / kg (opsional)
              </label>
              <input
                type="number"
                min="0"
                value={grainPrice}
                onChange={(e) => setGrainPrice(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 rounded-xl bg-stone-50 p-3 text-xs text-stone-700 border border-stone-200 cursor-pointer">
            <input
              type="checkbox"
              checked={deductFirst}
              onChange={(e) => setDeductFirst(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>Potong biaya saprodi/produksi dulu sebelum dibagi</span>
          </label>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-3 border border-emerald-100">
              <p className="text-[10px] font-bold uppercase text-stone-400">
                Pemilik Lahan ({ownerPercent}%)
              </p>
              <p className="text-lg font-black text-stone-900">
                {formatRp(shareResult.ownerShareRp)}
              </p>
              {shareResult.ownerGrainKg !== null && (
                <p className="text-[11px] text-emerald-700 font-semibold">
                  ≈ {shareResult.ownerGrainKg.toLocaleString('id-ID')} kg gabah
                </p>
              )}
            </div>
            <div className="bg-white rounded-xl p-3 border border-emerald-100">
              <p className="text-[10px] font-bold uppercase text-stone-400">
                Penggarap (Bersih)
              </p>
              <p
                className={`text-lg font-black ${
                  shareResult.tenantNetRp >= 0 ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {formatRp(shareResult.tenantNetRp)}
              </p>
              {shareResult.tenantGrainKg !== null && (
                <p className="text-[11px] text-stone-500">
                  Bagian kotor ≈ {shareResult.tenantGrainKg.toLocaleString('id-ID')} kg
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
