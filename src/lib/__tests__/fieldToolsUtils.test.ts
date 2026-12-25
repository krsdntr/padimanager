import { describe, it, expect } from 'vitest';
import {
  buildProfitShareWhatsAppText,
  calculateProfitSharing,
  calculateSprayMix,
  getBwdRecommendation,
} from '../fieldToolsUtils';

describe('fieldToolsUtils', () => {
  it('menghitung kalkulator tangki semprot untuk 3 mode dosis', () => {
    const perTank = calculateSprayMix({
      areaHa: 1,
      tankSizeLiters: 16,
      sprayVolumePerHa: 320,
      dosageMode: 'per_tank',
      dosageValue: 25,
      dosageUnit: 'ml',
    });
    expect(perTank.totalTanks).toBe(20);
    expect(perTank.dosagePerTank).toBe(25);
    expect(perTank.totalProductNeeded).toBe(500);

    const perLiter = calculateSprayMix({
      areaHa: 0.5,
      tankSizeLiters: 16,
      sprayVolumePerHa: 320,
      dosageMode: 'per_liter',
      dosageValue: 2,
      dosageUnit: 'ml',
    });
    expect(perLiter.totalWaterLiters).toBe(160);
    expect(perLiter.totalTanks).toBe(10);
    expect(perLiter.dosagePerTank).toBe(32);
    expect(perLiter.totalProductNeeded).toBe(320);

    const perHa = calculateSprayMix({
      areaHa: 2,
      tankSizeLiters: 16,
      sprayVolumePerHa: 320,
      dosageMode: 'per_ha',
      dosageValue: 400,
      dosageUnit: 'gram',
    });
    expect(perHa.totalTanks).toBe(40);
    expect(perHa.totalProductNeeded).toBe(800);
    expect(perHa.dosagePerTank).toBe(20);
  });

  it('memberikan rekomendasi BWD skala 2 sampai 5 secara benar', () => {
    expect(getBwdRecommendation(2, 1, 'standard').ureaPerHaKg).toBe(75);
    expect(getBwdRecommendation(3, 2, 'high').ureaTotalKg).toBe(150);
    expect(getBwdRecommendation(4, 1, 'standard').status).toBe('cukup');
    expect(getBwdRecommendation(4, 1, 'high').ureaPerHaKg).toBe(50);
    expect(getBwdRecommendation(5, 1, 'high').status).toBe('berlebih');
    expect(getBwdRecommendation(5, 1, 'high').ureaTotalKg).toBe(0);
  });

  it('menghitung bagi hasil Maro dan Mertelu bersih vs kotor', () => {
    const maroNet = calculateProfitSharing({
      grossIncome: 30000000,
      productionCost: 10000000,
      ownerPercent: 50,
      deductCostFirst: true,
      grainPricePerKg: 5000,
    });
    expect(maroNet.distributablePool).toBe(20000000);
    expect(maroNet.ownerShareRp).toBe(10000000);
    expect(maroNet.tenantNetRp).toBe(10000000);
    expect(maroNet.ownerGrainKg).toBe(2000);

    const merteluGross = calculateProfitSharing({
      grossIncome: 30000000,
      productionCost: 10000000,
      ownerPercent: 33.3,
      deductCostFirst: false,
    });
    expect(merteluGross.ownerShareRp).toBe(9990000);
    expect(merteluGross.tenantGrossRp).toBe(20010000);
    expect(merteluGross.tenantNetRp).toBe(10010000);

    const wa = buildProfitShareWhatsAppText({
      schemeLabel: 'Maro (50 : 50)',
      grossIncome: 30000000,
      productionCost: 10000000,
      deductCostFirst: true,
      result: maroNet,
    });
    expect(wa).toContain('Maro (50 : 50)');
    expect(wa).toContain('2.000 kg');
  });
});
