
export interface TaxResult {
  grossIncome: number;
  taxableIncome: number;
  baseTax: number;
  rebate: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  takeHome: number;
  slabs: { label: string; rate: number; amount: number }[];
}

export interface TaxInputs {
  salary: number;
  freelance: number;
  capitalGains: number;
  deduction80C: number;
  hraExemption: number;
  section24: number;
  nps80CCD: number;
  medical80D: number;
  otherDeductions: number;
}

export const formatRupee = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const calculateOldRegime = (inputs: TaxInputs): TaxResult => {
  const grossIncome = inputs.salary + inputs.freelance + inputs.capitalGains;
  const standardDeduction = 50000;
  
  // Deductions (capped where applicable)
  const ded80C = Math.min(inputs.deduction80C, 150000);
  const dedNPS = Math.min(inputs.nps80CCD, 50000);
  const dedMedical = Math.min(inputs.medical80D, 75000); // Assuming mix of self/parents
  const dedHomeLoan = Math.min(inputs.section24, 200000);
  
  const totalDeductions = standardDeduction + ded80C + inputs.hraExemption + dedHomeLoan + dedNPS + dedMedical + inputs.otherDeductions;
  const taxableIncome = Math.max(0, grossIncome - totalDeductions);

  let baseTax = 0;
  const slabs = [];

  if (taxableIncome > 1000000) {
    const amount = (taxableIncome - 1000000) * 0.3;
    baseTax += amount;
    slabs.push({ label: '> 10L', rate: 30, amount });
  }
  if (taxableIncome > 500000) {
    const amount = (Math.min(taxableIncome, 1000000) - 500000) * 0.2;
    baseTax += amount;
    slabs.push({ label: '5L - 10L', rate: 20, amount });
  }
  if (taxableIncome > 250000) {
    const amount = (Math.min(taxableIncome, 500000) - 250000) * 0.05;
    baseTax += amount;
    slabs.push({ label: '2.5L - 5L', rate: 5, amount });
  }
  if (taxableIncome <= 250000) {
    slabs.push({ label: '0 - 2.5L', rate: 0, amount: 0 });
  }

  // Rebate u/s 87A
  let rebate = 0;
  if (taxableIncome <= 500000) {
    rebate = baseTax;
  }

  const taxAfterRebate = baseTax - rebate;

  // Surcharge
  let surcharge = 0;
  if (taxableIncome > 50000000) surcharge = taxAfterRebate * 0.37;
  else if (taxableIncome > 20000000) surcharge = taxAfterRebate * 0.25;
  else if (taxableIncome > 10000000) surcharge = taxAfterRebate * 0.15;
  else if (taxableIncome > 5000000) surcharge = taxAfterRebate * 0.10;

  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTax = taxAfterRebate + surcharge + cess;

  return {
    grossIncome,
    taxableIncome,
    baseTax,
    rebate,
    surcharge,
    cess,
    totalTax,
    takeHome: grossIncome - totalTax,
    slabs: slabs.reverse(),
  };
};

export const calculateNewRegime = (inputs: TaxInputs): TaxResult => {
  const grossIncome = inputs.salary + inputs.freelance + inputs.capitalGains;
  const standardDeduction = 75000;
  
  // New regime doesn't allow most deductions, only standard deduction
  const taxableIncome = Math.max(0, grossIncome - standardDeduction);

  let baseTax = 0;
  const slabs = [];

  // FY 2025-26 Slabs
  if (taxableIncome > 2000000) {
    const amount = (taxableIncome - 2000000) * 0.3;
    baseTax += amount;
    slabs.push({ label: '> 20L', rate: 30, amount });
  }
  if (taxableIncome > 1600000) {
    const amount = (Math.min(taxableIncome, 2000000) - 1600000) * 0.2;
    baseTax += amount;
    slabs.push({ label: '16L - 20L', rate: 20, amount });
  }
  if (taxableIncome > 1200000) {
    const amount = (Math.min(taxableIncome, 1600000) - 1200000) * 0.15;
    baseTax += amount;
    slabs.push({ label: '12L - 16L', rate: 15, amount });
  }
  if (taxableIncome > 800000) {
    const amount = (Math.min(taxableIncome, 1200000) - 800000) * 0.1;
    baseTax += amount;
    slabs.push({ label: '8L - 12L', rate: 10, amount });
  }
  if (taxableIncome > 400000) {
    const amount = (Math.min(taxableIncome, 800000) - 400000) * 0.05;
    baseTax += amount;
    slabs.push({ label: '4L - 8L', rate: 5, amount });
  }
  if (taxableIncome <= 400000) {
    slabs.push({ label: '0 - 4L', rate: 0, amount: 0 });
  }

  // Rebate u/s 87A (New Regime FY 25-26)
  // If taxable income <= 12,00,000, tax is 0
  let rebate = 0;
  if (taxableIncome <= 1200000) {
    rebate = baseTax;
  }

  const taxAfterRebate = baseTax - rebate;

  // Surcharge (Capped at 25% for New Regime)
  let surcharge = 0;
  if (taxableIncome > 20000000) surcharge = taxAfterRebate * 0.25;
  else if (taxableIncome > 10000000) surcharge = taxAfterRebate * 0.15;
  else if (taxableIncome > 5000000) surcharge = taxAfterRebate * 0.10;

  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTax = taxAfterRebate + surcharge + cess;

  return {
    grossIncome,
    taxableIncome,
    baseTax,
    rebate,
    surcharge,
    cess,
    totalTax,
    takeHome: grossIncome - totalTax,
    slabs: slabs.reverse(),
  };
};
