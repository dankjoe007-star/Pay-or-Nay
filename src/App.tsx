import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  ArrowRight, 
  RefreshCcw,
  Clock,
  Wallet,
  TrendingDown,
  Brain,
  Sparkles
} from 'lucide-react';
import { analyzePurchase, AnalysisInput, AnalysisResult } from './services/geminiService';

/**
 * ImpactGauge Component
 * Renders a clean indicator for financial impact metrics.
 */
function ImpactGauge({ 
  value, 
  unit, 
  label, 
  colorClass = "text-charcoal-600" 
}: { 
  value: number; 
  unit: string; 
  label: string;
  colorClass?: string;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 min-w-[140px] bg-white border border-charcoal-500/10 rounded-xl shadow-sm">
      <p className="text-[9px] font-mono font-bold text-charcoal-500/60 uppercase tracking-widest mb-2">{label}</p>
      <div className={`text-4xl md:text-5xl font-sans font-black tracking-tighter ${colorClass} flex items-baseline`}>
        {value}
        <span className="text-sm font-bold ml-1 text-charcoal-500/40 uppercase">{unit}</span>
      </div>
      <div className="w-full h-1.5 bg-mint-100 mt-4 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(value * (unit === '%' ? 1 : 2), 100)}%` }}
          className={`h-full ${unit === '%' ? 'bg-mint-500' : 'bg-charcoal-500'}`}
        />
      </div>
    </div>
  );
}

/**
 * BrandLogo Component
 * Renders a minimalist charcoal Price Tag SVG.
 */
function BrandLogo() {
  return (
    <div className="flex flex-col items-center justify-center py-6">
      <div className="w-20 h-20 md:w-24 md:h-24 mb-6 text-forest-600">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" strokeWidth="2" />
        </svg>
      </div>
      <h1 className="text-4xl md:text-5xl font-black forest-text-gradient uppercase tracking-tighter font-sans text-center">
        Pay or Nay
      </h1>
      <div className="mt-4 h-1 w-12 bg-forest-600 rounded-full"></div>
    </div>
  );
}

export default function App() {
  const [formData, setFormData] = useState<AnalysisInput>({
    item: '',
    cost: '',
    reason: '',
    hourlyWage: '',
    availableBudget: ''
  });
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.item || !formData.cost || !formData.reason) {
      setError('Required: Item, cost, and justification.');
      return;
    }

    if (!formData.hourlyWage && !formData.availableBudget) {
      setError('Required: Wage or Budget for impact calculation.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzePurchase(formData);
      setAnalysis(result);
    } catch (err) {
      setError('Something went wrong. Let\'s try again.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setFormData({ item: '', cost: '', reason: '', hourlyWage: '', availableBudget: '' });
    setError(null);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col selection:bg-mint-500/30">
      <main className="flex-grow flex flex-col max-w-[1200px] mx-auto w-full items-center">
        {/* Logo Section */}
        <div className="py-4 flex flex-col items-center justify-center w-full">
          <BrandLogo />
        </div>

        <AnimatePresence mode="wait">
          {!analysis ? (
            <motion.div
              key="input-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-grow flex items-center justify-center p-4 w-full"
            >
              <div className="w-full max-w-2xl clean-card p-10 relative overflow-hidden">
                <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                  <div className="space-y-6">
                    <div className="group">
                      <label htmlFor="item" className="block text-[11px] font-bold text-charcoal-500/60 uppercase tracking-widest mb-2 transition-colors group-focus-within:text-forest-600">Purchase Item</label>
                      <input
                        id="item"
                        type="text"
                        className="w-full input-clean px-5 py-4 font-bold text-xl"
                        placeholder="What are you eyeing?"
                        value={formData.item}
                        onChange={(e) => setFormData({ ...formData, item: e.target.value })}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label htmlFor="cost" className="block text-[11px] font-bold text-charcoal-500/60 uppercase tracking-widest mb-2">Cost ($)</label>
                        <input
                          id="cost"
                          type="number"
                          step="0.01"
                          className="w-full input-clean px-5 py-4 font-mono text-2xl font-bold"
                          placeholder="0.00"
                          value={formData.cost}
                          onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="wage" className="block text-[11px] font-bold text-charcoal-500/60 uppercase tracking-widest mb-2">Hourly Wage ($ Optional)</label>
                        <input
                          id="wage"
                          type="number"
                          step="0.01"
                          className="w-full input-clean px-5 py-4 font-mono text-2xl font-bold"
                          placeholder="0.00"
                          value={formData.hourlyWage}
                          onChange={(e) => setFormData({ ...formData, hourlyWage: e.target.value })}
                        />
                      </div>
                      <div>
                        <label htmlFor="budget" className="block text-[11px] font-bold text-charcoal-500/60 uppercase tracking-widest mb-2">Budget Cap ($ Optional)</label>
                        <input
                          id="budget"
                          type="number"
                          step="0.01"
                          className="w-full input-clean px-5 py-4 font-mono text-2xl font-bold"
                          placeholder="0.00"
                          value={formData.availableBudget}
                          onChange={(e) => setFormData({ ...formData, availableBudget: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reason" className="block text-[11px] font-bold text-charcoal-500/60 uppercase tracking-widest mb-2">Reasoning</label>
                      <textarea
                        id="reason"
                        rows={3}
                        className="w-full input-clean px-5 py-4 text-base font-medium shadow-inner resize-none"
                        placeholder="Explain why you want this? The more details, the better the answer..."
                        value={formData.reason}
                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        required
                      ></textarea>
                    </div>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-lg"
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                    <button
                      type="submit"
                      disabled={isAnalyzing}
                      className="w-full bg-forest-600 hover:bg-forest-600/90 text-mint-50 font-bold text-sm uppercase tracking-[0.2em] py-5 px-6 transition-all flex items-center justify-center gap-3 group rounded-xl shadow-lg"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCcw className="animate-spin text-mint-100" size={20} />
                          Running Reality Check...
                        </>
                      ) : (
                        <>
                          Run Price Check
                          <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform text-mint-100" />
                        </>
                      )}
                    </button>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="analysis-result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-12 gap-6 w-full"
            >
              {/* Left Column: Data Summary */}
              <section className="col-span-12 lg:col-span-3">
                <div className="clean-card p-6 h-full">
                  <div className="flex items-center gap-2 mb-8 border-b border-charcoal-500/10 pb-4">
                    <Brain size={14} className="text-mint-500" />
                    <h2 className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500 opacity-60">Purchase Details</h2>
                  </div>
                  
                  <div className="space-y-8">
                    <div>
                      <label className="block text-[10px] text-charcoal-500 uppercase tracking-widest mb-1.5 opacity-60">Item</label>
                      <p className="font-bold text-xl leading-tight text-charcoal-800">{formData.item}</p>
                    </div>
                    <div>
                      <label className="block text-[10px] text-charcoal-500 uppercase tracking-widest mb-1.5 opacity-60">Price</label>
                      <p className="font-mono text-2xl text-mint-600 font-bold">${formData.cost}</p>
                    </div>
                    <div>
                      <label className="block text-[10px] text-charcoal-500 uppercase tracking-widest mb-1.5 opacity-60">Your Reasoning</label>
                      <p className="text-sm font-medium text-charcoal-500 mt-2 leading-relaxed bg-mint-50 p-4 rounded-lg border border-mint-100 italic">
                        "{formData.reason}"
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Middle Column: Impact Gauges */}
              <section className="col-span-12 lg:col-span-6 flex flex-col gap-6">
                <div className="clean-card p-8 relative overflow-hidden">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-2 h-2 rounded-full bg-mint-500"></div>
                    <h2 className="text-[11px] font-bold uppercase tracking-widest text-charcoal-500 opacity-60">The Numbers</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {analysis.hours_cost !== null && (
                      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-mint-50 rounded-xl border border-mint-100">
                        <p className="text-[9px] font-bold text-charcoal-500 uppercase tracking-widest mb-2 opacity-60">Hours Worked</p>
                        <div className="text-4xl md:text-5xl font-black tracking-tighter text-charcoal-600 flex items-baseline">
                          {analysis.hours_cost}
                          <span className="text-sm font-bold ml-1 text-mint-600 uppercase">hrs</span>
                        </div>
                      </div>
                    )}
                    
                    {analysis.budget_percentage !== null && (
                      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-mint-50 rounded-xl border border-mint-100">
                        <p className="text-[9px] font-bold text-charcoal-500 uppercase tracking-widest mb-2 opacity-60">Budget Used</p>
                        <div className="text-4xl md:text-5xl font-black tracking-tighter text-mint-600 flex items-baseline">
                          {analysis.budget_percentage}
                          <span className="text-sm font-bold ml-1 text-charcoal-500/40 uppercase">%</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-xl font-bold text-charcoal-800 leading-snug border-t border-charcoal-500/10 pt-6 italic">
                    "{analysis.impact_statement}"
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                  {/* Pros Section */}
                  <div className="clean-card p-6">
                    <div className="flex items-center gap-2 mb-5">
                      <Clock size={16} className="text-mint-500" />
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500 opacity-60">Why this is great</h3>
                    </div>
                    <div className="space-y-4">
                      {analysis.pros.map((pro, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <span className="text-[10px] font-mono text-mint-600 mt-0.5">[{i+1}]</span>
                          <p className="text-sm font-medium text-charcoal-600 leading-tight">{pro}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cons Section */}
                  <div className="clean-card p-6">
                    <div className="flex items-center gap-2 mb-5">
                      <TrendingDown size={16} className="text-red-500" />
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-charcoal-500 opacity-60">Things to think about</h3>
                    </div>
                    <div className="space-y-4">
                      {analysis.cons.map((con, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <span className="text-[10px] font-mono text-red-600 mt-0.5">[{i+1}]</span>
                          <p className="text-sm font-medium text-charcoal-600 leading-tight">{con}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Right Column: The Verdict */}
              <section className="col-span-12 lg:col-span-3">
                <div className="clean-card p-6 h-full flex flex-col justify-between">
                  <div className="space-y-8">
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal-500 opacity-60 text-center border-b border-charcoal-500/10 pb-4">Guide Verdict</h2>
                    
                    <div className="flex flex-col items-center py-6">
                      <div className={`p-8 w-full rounded-2xl border transition-all transform hover:scale-[1.02] flex flex-col items-center justify-center text-center ${
                        analysis.verdict.includes('BUY') ? 'led-buy' : 
                        analysis.verdict.includes('PASS') ? 'led-pass' : 
                        'led-hold'
                      }`}>
                        <div className="flex items-center gap-2 mb-2">
                           <Scale size={12} className={
                             analysis.verdict.includes('BUY') ? 'text-mint-600' : 
                             analysis.verdict.includes('PASS') ? 'text-red-600' : 'text-amber-500'
                           } />
                           <span className="text-[10px] font-bold tracking-widest uppercase text-charcoal-500 opacity-60">Guidance</span>
                        </div>
                        <span className="text-5xl font-black text-charcoal-800 tracking-tighter uppercase mb-1">
                          {analysis.verdict}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 bg-mint-50/50 border border-mint-100 rounded-xl shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <Wallet size={12} className="text-mint-600" />
                        <p className="text-[10px] font-bold uppercase text-charcoal-500 tracking-widest opacity-60">Guide's Note</p>
                      </div>
                      <p className="text-sm leading-relaxed text-charcoal-700 font-medium italic">
                        "{analysis.recommendation}"
                      </p>
                    </div>

                    {analysis.alternatives && analysis.alternatives.length > 0 && (
                      <div className="p-5 bg-mint-50 border border-mint-200 rounded-xl shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles size={12} className="text-forest-600" />
                          <p className="text-[10px] font-bold uppercase text-forest-600 tracking-widest">Smart Alternatives</p>
                        </div>
                        <ul className="space-y-3">
                          {analysis.alternatives.map((alt, i) => (
                            <li key={i} className="text-xs leading-relaxed text-charcoal-700 font-medium flex gap-2">
                              <span className="text-forest-600 shrink-0">•</span>
                              {alt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={handleReset}
                    className="mt-8 w-full py-5 bg-mint-500 hover:bg-mint-600 text-charcoal-800 rounded-xl font-bold text-[11px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 group shadow-md"
                  >
                    <RefreshCcw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
                    New Price Check
                  </button>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tip Jar Button */}
        <div className="mt-12 mb-4 flex justify-center w-full">
          <a
            href="https://buymeacoffee.com/payornayapp?new=1"
            target="_blank"
            rel="noopener noreferrer"
            className="group px-8 py-3 bg-white border border-forest-600 text-forest-600 rounded-full font-bold text-xs md:text-sm shadow-sm hover:bg-forest-600 hover:text-white transition-all active:scale-95 flex items-center gap-2"
          >
            Did this guide help you? Treat the developer to a coffee ☕
          </a>
        </div>

        {/* Footer Status Bar */}
        <footer className="mt-6 py-6 w-full border-t border-charcoal-500/10 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[9px] font-mono text-charcoal-500/40 uppercase tracking-[0.2em]">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isAnalyzing ? 'bg-amber-500' : 'bg-mint-500'}`}></div>
            <span>Module: PayOrNay_v1.5</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Status:</span>
            <span className={isAnalyzing ? 'text-amber-600 animate-pulse' : 'text-charcoal-500'}>
              {isAnalyzing ? 'Thinking...' : 'Ready to help'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>Auth:</span>
            <span className="text-charcoal-500">Your Financial Guide</span>
          </div>
          <div className="opacity-40">
            Node: 0x42_PN
          </div>
        </footer>
      </main>
    </div>
  );
}
