import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, AlertTriangle, TrendingUp, ShieldCheck, PieChart, X, Check, Save, History, RefreshCw } from 'lucide-react';
import { InputGroup } from '@/components/InputGroup';
import { useCreateCalculation } from '@/hooks/use-calculations';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

const PLATFORMS = [
  { id: 'own', name: '자사몰 (카페24 등)', rate: 2.7, range: '1.8~3.5%' },
  { id: 'naver', name: '스마트스토어', rate: 4.8, range: '3.98~5.63%' },
  { id: 'coupang', name: '쿠팡 (판매자배송)', rate: 7.5, range: '4~10.9%' },
  { id: 'openmarket', name: '11번가/G마켓 등', rate: 11.0, range: '9~13%' },
  { id: 'fashion', name: '지그재그/에이블리', rate: 6.3, range: '5.5~7%' },
  { id: 'ssg', name: '종합몰 (SSG/롯데)', rate: 12.5, range: '10~15%' },
  { id: 'ohou', name: '오늘의집', rate: 18.5, range: '15~22%' },
  { id: 'musinsa', name: '무신사', rate: 27.5, range: '25~30%' },
];

export default function Calculator() {
  const { mutate: saveCalculation, isPending } = useCreateCalculation();

  // --- State Management ---
  const [mode, setMode] = useState<'lite' | 'pro'>('lite');
  const [isVatChecked, setIsVatChecked] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showPlatformSelector, setShowPlatformSelector] = useState(false);
  const [selectedPlatformIds, setSelectedPlatformIds] = useState<string[]>(['naver']);

  const [inputs, setInputs] = useState({
    sellingPrice: 39000,
    costPrice: 15000,
    packingShipping: 3000,
    marketFeeRate: 4.8,
    variableEtc: 500,
    fixedTotalLite: 3000000,
    labor: 2500000,
    rent: 1000000,
    solution: 100000,
    fixedEtc: 400000,
    targetQuantity: 500
  });

  // --- Calculation Logic ---
  const vatAmount = isVatChecked ? (inputs.sellingPrice - inputs.costPrice) * 0.1 : 0;
  const marketFeeAmount = Math.round(inputs.sellingPrice * (inputs.marketFeeRate / 100));

  const totalVariableCost = 
    Number(inputs.costPrice) + 
    Number(inputs.packingShipping) + 
    marketFeeAmount + 
    Number(inputs.variableEtc) + 
    (vatAmount > 0 ? vatAmount : 0);

  const contributionMargin = inputs.sellingPrice - totalVariableCost;

  const totalFixedCost = mode === 'lite' 
    ? Number(inputs.fixedTotalLite)
    : Number(inputs.labor) + Number(inputs.rent) + Number(inputs.solution) + Number(inputs.fixedEtc);

  const fixedPerUnit = inputs.targetQuantity > 0 ? totalFixedCost / inputs.targetQuantity : 0;
  const finalUnitCost = totalVariableCost + fixedPerUnit;
  const profitBeforeAds = contributionMargin - fixedPerUnit;
  
  let bepRoas = 0;
  let isImpossible = false;
  let statusMessage = "안정적인 수익 구간입니다.";
  let statusColor = "text-green-500 bg-green-500/10";

  if (profitBeforeAds <= 0) {
    isImpossible = true;
    bepRoas = 0;
    statusMessage = "구조적 적자 상태입니다. 판매할수록 손해입니다.";
    statusColor = "text-destructive bg-destructive/10";
  } else {
    bepRoas = (inputs.sellingPrice / profitBeforeAds) * 100;
    
    if (bepRoas > 1000) {
      statusMessage = "목표 ROAS가 너무 높습니다. 비용 절감이 필요합니다.";
      statusColor = "text-orange-500 bg-orange-500/10";
    } else if (bepRoas < 200) {
      statusMessage = "매우 여유로운 마진 구간입니다!";
      statusColor = "text-blue-500 bg-blue-500/10";
    }
  }

  // --- Handlers ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: Number(value) }));
  };

  const handlePlatformToggle = (platformId: string) => {
    let newSelectedIds = [...selectedPlatformIds];
    if (newSelectedIds.includes(platformId)) {
      newSelectedIds = newSelectedIds.filter(id => id !== platformId);
    } else {
      newSelectedIds.push(platformId);
    }
    
    setSelectedPlatformIds(newSelectedIds);

    if (newSelectedIds.length > 0) {
      const totalRate = newSelectedIds.reduce((sum, id) => {
        const platform = PLATFORMS.find(p => p.id === id);
        return sum + (platform ? platform.rate : 0);
      }, 0);
      const avgRate = totalRate / newSelectedIds.length;
      
      setInputs(prev => ({
        ...prev,
        marketFeeRate: Number(avgRate.toFixed(2))
      }));
    } else {
      setInputs(prev => ({ ...prev, marketFeeRate: 0 }));
    }
  };

  const handleSave = () => {
    saveCalculation({
      inputs: inputs,
      result: {
        vatAmount,
        marketFeeAmount,
        totalVariableCost,
        contributionMargin,
        totalFixedCost,
        fixedPerUnit,
        finalUnitCost,
        profitBeforeAds,
        bepRoas,
        isImpossible,
        statusMessage
      }
    });
  };

  const fmt = (num: number) => Math.round(num).toLocaleString('ko-KR');

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 font-sans text-slate-800 flex justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl flex flex-col gap-6"
      >
        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
          
          {/* Header */}
          <div className="bg-gradient-to-br from-indigo-600 via-primary to-indigo-700 p-8 text-white relative overflow-hidden">
            {/* Background Texture */}
            <div className="absolute inset-0 opacity-10" 
              style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-6 transform transition-all hover:scale-105 duration-300">
                {!imgError ? (
                  <img 
                    src="./BRFST_Logo_W.png" 
                    alt="Breakfast Logo" 
                    className="h-20 object-contain brightness-0 invert opacity-90"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <h1 className="text-3xl font-display font-bold flex items-center justify-center gap-3 tracking-tight">
                    Breakfast <span className="text-indigo-200 font-light text-xl border-l border-indigo-400 pl-3">BEP Calculator</span>
                  </h1>
                )}
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 text-left border border-white/20 shadow-lg max-w-lg w-full">
                <p className="text-indigo-50 text-sm mb-4 leading-relaxed font-light">
                  Breakfast uses verified logic, not guesswork. Calculate your exact BEP ROAS to turn uncertain numbers into clear growth indicators.
                </p>
                
                <div className="bg-indigo-900/40 rounded-xl p-3 text-xs text-indigo-100 flex gap-3 items-start border border-indigo-500/30">
                  <Info size={16} className="text-yellow-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-yellow-400 block mb-1">What is BEP ROAS?</span>
                    The <span className="text-white border-b border-indigo-400/50 font-medium">minimum advertising efficiency</span> needed to break even.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="flex border-b border-slate-100 bg-slate-50/50 p-1">
            <button 
              onClick={() => setMode('lite')}
              className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 rounded-xl
                ${mode === 'lite' 
                  ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
            >
              <ShieldCheck size={18} />
              Lite Mode (Privacy)
            </button>
            <button 
              onClick={() => setMode('pro')}
              className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 rounded-xl
                ${mode === 'pro' 
                  ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
            >
              <PieChart size={18} />
              Pro Mode (Detailed)
            </button>
          </div>

          <div className="p-6 md:p-8 space-y-10">
            
            {/* Section 1: Variable Costs */}
            <section className="animate-fade-in-down">
              <div className="flex items-center gap-3 mb-5">
                <span className="bg-indigo-100 text-indigo-700 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-sm">1</span>
                <h2 className="text-base font-bold text-slate-700 uppercase tracking-wide">
                   Variable Cost Per Unit
                </h2>
              </div>
              
              <div className="space-y-3 bg-white pl-4 border-l-2 border-indigo-100">
                <InputGroup label="① Selling Price" name="sellingPrice" value={inputs.sellingPrice} onChange={handleChange} highlight />
                <InputGroup label="② Cost Price" name="costPrice" value={inputs.costPrice} onChange={handleChange} />
                <InputGroup label="③ Packing & Shipping" name="packingShipping" value={inputs.packingShipping} onChange={handleChange} />
                
                {/* Platform Selector */}
                <div className="relative py-1">
                  <div className="flex items-center justify-between group">
                    <div 
                      className="text-sm font-medium text-slate-600 group-hover:text-primary flex items-center gap-2 cursor-pointer" 
                      onClick={() => setShowPlatformSelector(!showPlatformSelector)}
                    >
                      ④ Market Fee
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold transition-all
                        ${showPlatformSelector ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                        {showPlatformSelector ? 'Close' : 'Select Platform'}
                      </span>
                    </div>
                    <div className="relative w-40">
                      <input
                        type="number"
                        name="marketFeeRate"
                        value={inputs.marketFeeRate === 0 ? '' : inputs.marketFeeRate}
                        onChange={handleChange}
                        className="w-full pl-3 pr-8 py-2.5 text-right border border-slate-200 rounded-xl transition-all focus:ring-2 focus:outline-none text-sm font-mono bg-white text-slate-800 focus:ring-primary/20 focus:border-primary"
                        placeholder="0"
                        step="0.1"
                      />
                      <span className="absolute right-3 top-2.5 text-sm select-none text-slate-400">%</span>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 mt-1 text-right">
                    * Calculates average fee of selected platforms
                  </p>

                  <AnimatePresence>
                    {showPlatformSelector && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -10, height: 0 }}
                        className="absolute left-0 top-12 w-full z-50 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden ring-1 ring-black/5"
                      >
                        <div className="flex justify-between items-center p-3 border-b border-slate-50 bg-slate-50/50">
                          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                            <Check size={14} className="text-indigo-600" />
                            Select Platforms (Multiple)
                          </h3>
                          <button onClick={() => setShowPlatformSelector(false)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-200 rounded-full transition-colors">
                            <X size={14} />
                          </button>
                        </div>
                        
                        <div className="p-1 max-h-60 overflow-y-auto custom-scrollbar">
                          {PLATFORMS.map((platform) => {
                            const isSelected = selectedPlatformIds.includes(platform.id);
                            return (
                              <div 
                                key={platform.id}
                                onClick={() => handlePlatformToggle(platform.id)}
                                className={`flex justify-between items-center p-2.5 m-1 rounded-lg cursor-pointer transition-all duration-200 text-xs 
                                  ${isSelected ? 'bg-indigo-50 border border-indigo-100' : 'hover:bg-slate-50 border border-transparent text-slate-500'}`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors
                                    ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                                    {isSelected && <Check size={10} className="text-white" />}
                                  </div>
                                  <span className={`font-medium ${isSelected ? 'text-indigo-900' : 'text-slate-600'}`}>
                                    {platform.name}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className={`font-bold block ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`}>
                                    {platform.rate}%
                                  </span>
                                  <span className="text-[10px] text-slate-400 opacity-80">
                                    ({platform.range})
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <InputGroup label="⑤ Misc (CS/Gifts)" name="variableEtc" value={inputs.variableEtc} onChange={handleChange} />
                
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100 mt-2 transition-colors hover:border-slate-200">
                  <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                    <div className="relative flex items-center">
                      <input 
                        type="checkbox" 
                        checked={isVatChecked} 
                        onChange={(e) => setIsVatChecked(e.target.checked)} 
                        className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-slate-300 shadow transition-all checked:border-indigo-600 checked:bg-indigo-600 hover:shadow-md focus:ring-1 focus:ring-indigo-600"
                      />
                      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100 pointer-events-none">
                        <Check size={10} strokeWidth={4} />
                      </span>
                    </div>
                    <span>Include VAT (10%)</span>
                  </label>
                  <span className={`text-sm font-mono font-medium ${isVatChecked ? 'text-indigo-600' : 'text-slate-300'}`}>
                    {isVatChecked ? `+${fmt(vatAmount)}` : '0'} ₩
                  </span>
                </div>
              </div>

              <div className="mt-5 flex justify-between items-center text-sm p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <span className="text-slate-600 font-medium">Contribution Margin (Profit)</span>
                <span className={`font-mono font-bold text-lg ${contributionMargin < 0 ? 'text-destructive' : 'text-indigo-600'}`}>
                  {fmt(contributionMargin)} ₩
                </span>
              </div>
            </section>

            <div className="h-px bg-slate-100 w-full" />

            {/* Section 2: Fixed Costs */}
            <section className="animate-fade-in-down" style={{ animationDelay: '0.1s' }}>
               <div className="flex items-center gap-3 mb-5">
                <span className="bg-indigo-100 text-indigo-700 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-sm">2</span>
                <h2 className="text-base font-bold text-slate-700 uppercase tracking-wide">
                   Monthly Fixed Costs
                </h2>
              </div>

              <AnimatePresence mode="wait">
                {mode === 'lite' ? (
                  <motion.div 
                    key="lite"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="bg-blue-50/40 p-5 rounded-2xl border border-blue-100"
                  >
                     <InputGroup label="💰 Total Monthly Budget" name="fixedTotalLite" value={inputs.fixedTotalLite} onChange={handleChange} />
                     <div className="flex items-start gap-2 mt-4 text-xs text-blue-600 bg-white/80 p-3 rounded-lg border border-blue-100/50">
                       <Info size={14} className="mt-0.5 shrink-0" /> 
                       <p>Data is not saved permanently on the server in Lite mode unless you click save.<br/>Enter estimate for Labor + Rent + Server + Tools.</p>
                     </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="pro"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-3 bg-slate-50/50 p-5 rounded-2xl border border-slate-100"
                  >
                    <InputGroup label="Labor (Salary/Insurance)" name="labor" value={inputs.labor} onChange={handleChange} />
                    <InputGroup label="Rent & Utilities" name="rent" value={inputs.rent} onChange={handleChange} />
                    <InputGroup label="Solutions & Server" name="solution" value={inputs.solution} onChange={handleChange} />
                    <InputGroup label="Operations & Misc" name="fixedEtc" value={inputs.fixedEtc} onChange={handleChange} />
                    <div className="border-t border-slate-200 pt-3 mt-3 flex justify-between items-center">
                      <span className="text-sm font-medium text-slate-500">Total Fixed Costs</span>
                      <span className="text-base font-mono font-bold text-slate-700">{fmt(totalFixedCost)} ₩</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            {/* Section 3: Target & Results */}
            <section className="relative overflow-hidden rounded-2xl shadow-2xl bg-slate-900 text-white transform transition-transform hover:scale-[1.01] duration-500 group">
              {/* Decorative Gradients */}
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl group-hover:bg-indigo-500/30 transition-colors"></div>
              <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 rounded-full bg-blue-500/10 blur-3xl"></div>

              <div className="relative z-10 p-8">
                <h2 className="text-base font-bold mb-8 flex items-center gap-3 text-yellow-400 uppercase tracking-widest">
                  <TrendingUp size={20} /> 
                  Target & Final Result
                </h2>
                
                <div className="mb-8 bg-white/5 p-5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <label className="block text-xs text-slate-300 mb-2 font-bold uppercase tracking-wide">Target Monthly Sales (Units)</label>
                  <div className="flex items-center relative">
                    <input 
                      type="number" 
                      name="targetQuantity"
                      value={inputs.targetQuantity}
                      onChange={handleChange}
                      className="w-full bg-transparent border-b border-slate-600 py-2 text-white focus:outline-none focus:border-yellow-400 text-right font-mono text-3xl font-bold transition-colors"
                    />
                    <span className="ml-2 text-sm text-slate-400 font-medium absolute right-0 -bottom-5">Units</span>
                  </div>
                </div>

                <div className="space-y-4 mb-8 text-sm text-slate-300 border-t border-white/10 pt-6">
                  <div className="flex justify-between items-center">
                    <span className="opacity-80">Fixed Cost Per Unit</span>
                    <span className="font-mono text-white">{fmt(Math.round(fixedPerUnit))} ₩</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="opacity-80">Final Unit Cost (Var + Fixed)</span>
                    <span className="font-mono text-xl font-bold text-white">{fmt(Math.round(finalUnitCost))} ₩</span>
                  </div>
                </div>

                <div className="bg-gradient-to-b from-white/10 to-white/5 rounded-2xl p-6 text-center backdrop-blur-md border border-white/10 shadow-inner mb-6">
                  <p className="text-sm text-indigo-200 mb-3 font-medium uppercase tracking-wide">Target ROAS to Break Even</p>
                  
                  {isImpossible ? (
                    <div className="animate-pulse">
                      <div className="text-destructive font-bold text-2xl flex items-center justify-center gap-2 mb-2">
                        <AlertTriangle size={28} /> Impossible
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="text-6xl font-black text-yellow-400 tracking-tighter drop-shadow-lg font-display">
                        {Math.round(bepRoas)}%
                      </div>
                      <p className="text-xs text-slate-400 mt-3 font-light">
                         Max ad spend per unit: <span className="text-white font-bold font-mono text-sm">{fmt(profitBeforeAds)} ₩</span>
                      </p>
                    </div>
                  )}
                </div>
                
                <div className={`text-center text-xs font-bold px-4 py-3 rounded-xl border border-white/5 ${statusColor}`}>
                  {statusMessage}
                </div>
                
                {isImpossible && (
                  <div className="mt-4 p-4 bg-destructive/20 rounded-xl text-xs text-red-100 text-center leading-relaxed border border-destructive/30">
                    Your <strong>Selling Price</strong> is lower than <strong>Total Cost</strong>.<br/>
                    You must raise prices, cut fixed costs, or increase volume.
                  </div>
                )}
              </div>
            </section>
            
            <div className="flex justify-end gap-4">
               <Link href="/history">
                <Button variant="outline" className="gap-2">
                  <History size={16} />
                  History
                </Button>
               </Link>
               <Button 
                onClick={handleSave} 
                disabled={isPending}
                className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200"
              >
                {isPending ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                Save Calculation
              </Button>
            </div>

          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-slate-400 text-xs py-6 opacity-60 hover:opacity-100 transition-opacity">
          <p className="font-medium">Growth Company Builder Breakfast</p>
          <p className="mt-1">Copyright © Breakfast. All rights reserved.</p>
        </footer>

      </motion.div>
    </div>
  );
}
