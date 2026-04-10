/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  TrendingDown, 
  TrendingUp, 
  Info, 
  Wallet, 
  PiggyBank, 
  ArrowRightLeft,
  ChevronRight,
  IndianRupee,
  PieChart as PieChartIcon,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from '@/components/ui/tooltip';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  calculateOldRegime, 
  calculateNewRegime, 
  formatRupee, 
  TaxInputs, 
  TaxResult 
} from '@/lib/tax-logic';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

export default function App() {
  const [inputs, setInputs] = useState<TaxInputs>({
    salary: 1200000,
    freelance: 0,
    capitalGains: 0,
    deduction80C: 150000,
    hraExemption: 0,
    section24: 0,
    nps80CCD: 50000,
    medical80D: 25000,
    otherDeductions: 0,
  });

  const oldRegime = useMemo(() => calculateOldRegime(inputs), [inputs]);
  const newRegime = useMemo(() => calculateNewRegime(inputs), [inputs]);

  const savings = Math.abs(oldRegime.totalTax - newRegime.totalTax);
  const betterRegime = oldRegime.totalTax < newRegime.totalTax ? 'Old Regime' : 'New Regime';

  const [localInputs, setLocalInputs] = useState<Record<string, string>>({
    salary: '12,00,000',
    freelance: '0',
    capitalGains: '0',
    deduction80C: '1,50,000',
    hraExemption: '0',
    section24: '0',
    nps80CCD: '50,000',
    medical80D: '25,000',
    otherDeductions: '0',
  });

  const handleInputChange = (field: keyof TaxInputs, value: string) => {
    // Remove non-numeric characters for the logic
    const cleanValue = value.replace(/[^0-9]/g, '');
    const numValue = parseInt(cleanValue) || 0;
    
    // Update logic state
    setInputs(prev => ({ ...prev, [field]: numValue }));
    
    // Update local display state with formatting
    setLocalInputs(prev => ({ 
      ...prev, 
      [field]: numValue === 0 && cleanValue === '' ? '' : numValue.toLocaleString('en-IN') 
    }));
  };

  const chartData = [
    { name: 'Old Regime', tax: oldRegime.totalTax, color: '#ef4444' },
    { name: 'New Regime', tax: newRegime.totalTax, color: '#22c55e' },
  ];

  const pieDataOld = [
    { name: 'Base Tax', value: oldRegime.baseTax - oldRegime.rebate },
    { name: 'Surcharge', value: oldRegime.surcharge },
    { name: 'Cess', value: oldRegime.cess },
  ].filter(d => d.value > 0);

  const pieDataNew = [
    { name: 'Base Tax', value: newRegime.baseTax - newRegime.rebate },
    { name: 'Surcharge', value: newRegime.surcharge },
    { name: 'Cess', value: newRegime.cess },
  ].filter(d => d.value > 0);

  return (
    <div className="dark min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-emerald-500/30">
      <TooltipProvider>
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
          {/* Header */}
          <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-emerald-500 font-mono text-sm tracking-widest uppercase">
                <Calculator className="w-4 h-4" />
                <span>Financial Year 2025-26</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
                TaxRegime Comparison
              </h1>
              <p className="text-zinc-400 max-w-xl">
                Compare your tax liability between the Old and New regimes with the latest budget updates.
              </p>
            </div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 flex items-center gap-4"
            >
              <div className="bg-emerald-500/20 p-3 rounded-xl">
                <PiggyBank className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <p className="text-xs text-emerald-500/70 font-medium uppercase tracking-wider">Potential Savings</p>
                <p className="text-2xl font-bold text-emerald-400">{formatRupee(savings)}</p>
                <p className="text-xs text-zinc-500 mt-1">Switch to <span className="text-emerald-500 font-semibold">{betterRegime}</span></p>
              </div>
            </motion.div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Inputs Section */}
            <aside className="lg:col-span-4 space-y-6">
              <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-500" />
                    Income Sources
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="salary" className="text-zinc-400">Annual Gross Salary</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <Input 
                        id="salary"
                        value={localInputs.salary}
                        onChange={(e) => handleInputChange('salary', e.target.value)}
                        className="pl-10 bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="freelance" className="text-zinc-400">Freelance / Business Income</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <Input 
                        id="freelance"
                        value={localInputs.freelance}
                        onChange={(e) => handleInputChange('freelance', e.target.value)}
                        className="pl-10 bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="capitalGains" className="text-zinc-400">Capital Gains</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <Input 
                        id="capitalGains"
                        value={localInputs.capitalGains}
                        onChange={(e) => handleInputChange('capitalGains', e.target.value)}
                        className="pl-10 bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-emerald-500" />
                    Deductions (Old Regime)
                  </CardTitle>
                  <CardDescription className="text-zinc-500">
                    These apply only to the Old Regime.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="80c" className="text-zinc-400">Section 80C</Label>
                      <span className="text-[10px] text-zinc-600 uppercase font-bold">Max 1.5L</span>
                    </div>
                    <Input 
                      id="80c"
                      value={localInputs.deduction80C}
                      onChange={(e) => handleInputChange('deduction80C', e.target.value)}
                      className="bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hra" className="text-zinc-400">HRA Exemption</Label>
                    <Input 
                      id="hra"
                      value={localInputs.hraExemption}
                      onChange={(e) => handleInputChange('hraExemption', e.target.value)}
                      className="bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="sec24" className="text-zinc-400">Home Loan Interest (Sec 24)</Label>
                      <span className="text-[10px] text-zinc-600 uppercase font-bold">Max 2L</span>
                    </div>
                    <Input 
                      id="sec24"
                      value={localInputs.section24}
                      onChange={(e) => handleInputChange('section24', e.target.value)}
                      className="bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="nps" className="text-zinc-400">NPS (80CCD 1B)</Label>
                      <span className="text-[10px] text-zinc-600 uppercase font-bold">Max 50K</span>
                    </div>
                    <Input 
                      id="nps"
                      value={localInputs.nps80CCD}
                      onChange={(e) => handleInputChange('nps80CCD', e.target.value)}
                      className="bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="medical" className="text-zinc-400">Medical Insurance (80D)</Label>
                    <Input 
                      id="medical"
                      value={localInputs.medical80D}
                      onChange={(e) => handleInputChange('medical80D', e.target.value)}
                      className="bg-zinc-950 border-zinc-800 focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </CardContent>
              </Card>
            </aside>

            {/* Results Section */}
            <main className="lg:col-span-8 space-y-8">
              {/* Comparison Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div layout>
                  <Card className={`h-full border-2 transition-all duration-500 ${betterRegime === 'Old Regime' ? 'border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_-10px_rgba(16,185,129,0.2)]' : 'border-zinc-800 bg-zinc-900/30'}`}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl font-bold">Old Regime</CardTitle>
                          <CardDescription className="text-zinc-500">Traditional with deductions</CardDescription>
                        </div>
                        {betterRegime === 'Old Regime' && (
                          <span className="bg-emerald-500 text-emerald-950 text-[10px] font-black uppercase px-2 py-1 rounded">Recommended</span>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-1">
                        <p className="text-sm text-zinc-400">Total Tax Payable</p>
                        <p className={`text-3xl font-bold ${betterRegime === 'Old Regime' ? 'text-emerald-400' : 'text-zinc-100'}`}>
                          {formatRupee(oldRegime.totalTax)}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800/50">
                        <div>
                          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Taxable Income</p>
                          <p className="text-sm font-semibold">{formatRupee(oldRegime.taxableIncome)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Monthly Take Home</p>
                          <p className="text-sm font-semibold">{formatRupee(oldRegime.takeHome / 12)}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Tax Breakdown</p>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Base Tax</span>
                            <span>{formatRupee(oldRegime.baseTax)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Rebate (87A)</span>
                            <span className="text-emerald-500">-{formatRupee(oldRegime.rebate)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Surcharge</span>
                            <span>{formatRupee(oldRegime.surcharge)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Cess (4%)</span>
                            <span>{formatRupee(oldRegime.cess)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div layout>
                  <Card className={`h-full border-2 transition-all duration-500 ${betterRegime === 'New Regime' ? 'border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_-10px_rgba(16,185,129,0.2)]' : 'border-zinc-800 bg-zinc-900/30'}`}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl font-bold">New Regime</CardTitle>
                          <CardDescription className="text-zinc-500">Simplified (Default)</CardDescription>
                        </div>
                        {betterRegime === 'New Regime' && (
                          <span className="bg-emerald-500 text-emerald-950 text-[10px] font-black uppercase px-2 py-1 rounded">Recommended</span>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-1">
                        <p className="text-sm text-zinc-400">Total Tax Payable</p>
                        <p className={`text-3xl font-bold ${betterRegime === 'New Regime' ? 'text-emerald-400' : 'text-zinc-100'}`}>
                          {formatRupee(newRegime.totalTax)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800/50">
                        <div>
                          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Taxable Income</p>
                          <p className="text-sm font-semibold">{formatRupee(newRegime.taxableIncome)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Monthly Take Home</p>
                          <p className="text-sm font-semibold">{formatRupee(newRegime.takeHome / 12)}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Tax Breakdown</p>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Base Tax</span>
                            <span>{formatRupee(newRegime.baseTax)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Rebate (87A)</span>
                            <span className="text-emerald-500">-{formatRupee(newRegime.rebate)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Surcharge</span>
                            <span>{formatRupee(newRegime.surcharge)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-400">Cess (4%)</span>
                            <span>{formatRupee(newRegime.cess)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Visualizations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="bg-zinc-900/30 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-emerald-500" />
                      Tax Comparison
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                        <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px' }}
                          formatter={(v: number) => [formatRupee(v), 'Tax']}
                        />
                        <Bar dataKey="tax" radius={[4, 4, 0, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="bg-zinc-900/30 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <PieChartIcon className="w-4 h-4 text-emerald-500" />
                      Tax Composition (New)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieDataNew}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieDataNew.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#10b981', '#f59e0b', '#3b82f6'][index % 3]} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px' }}
                          formatter={(v: number) => [formatRupee(v), 'Amount']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-4 text-[10px] text-zinc-500 uppercase font-bold">
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Base</div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500" /> Surcharge</div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /> Cess</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Slab Table */}
              <Card className="bg-zinc-900/30 border-zinc-800 overflow-hidden">
                <CardHeader className="bg-zinc-900/50 border-b border-zinc-800">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-emerald-500" />
                    Slab-wise Comparison
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="new" className="w-full">
                    <TabsList className="w-full justify-start rounded-none bg-transparent border-b border-zinc-800 h-12 p-0">
                      <TabsTrigger value="new" className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-emerald-500/5 h-full px-6">New Regime Slabs</TabsTrigger>
                      <TabsTrigger value="old" className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-emerald-500/5 h-full px-6">Old Regime Slabs</TabsTrigger>
                    </TabsList>
                    <TabsContent value="new" className="m-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-zinc-800 hover:bg-transparent">
                            <TableHead className="text-zinc-500">Income Slab</TableHead>
                            <TableHead className="text-zinc-500">Rate</TableHead>
                            <TableHead className="text-zinc-500 text-right">Tax Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {newRegime.slabs.map((slab, i) => (
                            <TableRow key={i} className="border-zinc-800 hover:bg-zinc-800/20">
                              <TableCell className="font-medium">{slab.label}</TableCell>
                              <TableCell>{slab.rate}%</TableCell>
                              <TableCell className="text-right">{formatRupee(slab.amount)}</TableCell>
                            </TableRow>
                          ))}
                          <TableRow className="border-zinc-800 bg-zinc-900/50 font-bold">
                            <TableCell colSpan={2}>Total Base Tax</TableCell>
                            <TableCell className="text-right">{formatRupee(newRegime.baseTax)}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TabsContent>
                    <TabsContent value="old" className="m-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-zinc-800 hover:bg-transparent">
                            <TableHead className="text-zinc-500">Income Slab</TableHead>
                            <TableHead className="text-zinc-500">Rate</TableHead>
                            <TableHead className="text-zinc-500 text-right">Tax Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {oldRegime.slabs.map((slab, i) => (
                            <TableRow key={i} className="border-zinc-800 hover:bg-zinc-800/20">
                              <TableCell className="font-medium">{slab.label}</TableCell>
                              <TableCell>{slab.rate}%</TableCell>
                              <TableCell className="text-right">{formatRupee(slab.amount)}</TableCell>
                            </TableRow>
                          ))}
                          <TableRow className="border-zinc-800 bg-zinc-900/50 font-bold">
                            <TableCell colSpan={2}>Total Base Tax</TableCell>
                            <TableCell className="text-right">{formatRupee(oldRegime.baseTax)}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Info Section */}
              <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6 flex gap-4">
                <Info className="w-6 h-6 text-blue-400 shrink-0" />
                <div className="space-y-2">
                  <h4 className="font-bold text-blue-400">Key Changes in FY 2025-26</h4>
                  <ul className="text-sm text-zinc-400 space-y-1 list-disc pl-4">
                    <li>Standard Deduction in New Regime increased to ₹75,000.</li>
                    <li>New tax slabs introduced in New Regime with Nil tax up to ₹4 Lakh.</li>
                    <li>Rebate u/s 87A in New Regime now applicable for income up to ₹12 Lakh.</li>
                    <li>Old Regime remains unchanged with ₹50,000 Standard Deduction.</li>
                  </ul>
                </div>
              </div>
            </main>
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}
