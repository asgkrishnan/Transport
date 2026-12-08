import { useState, type FormEvent } from 'react';
import { CheckCircle2, Container, Package, Truck, X } from 'lucide-react';
import { BRAND_NAME, HUB_LOCATION, ROAD_CORRIDORS } from '../data/transportConfig';

export type LorryFleetMode = '20ft' | '32ft' | '40ft';

interface QuoteDrawerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: LorryFleetMode;
}

const FLEET_OPTIONS: { id: LorryFleetMode; label: string; sub: string }[] = [
  { id: '20ft', label: '20ft Container', sub: 'Up to 9T' },
  { id: '32ft', label: '32ft SXL / MXL', sub: '7T – 15T' },
  { id: '40ft', label: '40ft Trailer', sub: 'Up to 28T' },
];

export function QuoteDrawerModal({
  open,
  onOpenChange,
  defaultMode = '32ft',
}: QuoteDrawerModalProps) {
  const [mode, setMode] = useState<LorryFleetMode>(defaultMode);
  const [origin, setOrigin] = useState<string>(ROAD_CORRIDORS[0]);
  const [destination, setDestination] = useState<string>(ROAD_CORRIDORS[1]);
  const [loadType, setLoadType] = useState('FTL (Full Truck Load)');
  const [weightTons, setWeightTons] = useState('14 Tons');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const refId = `SRT-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refId);
  };

  const resetAndClose = () => {
    setSubmittedRef(null);
    onOpenChange(false);
  };

  const selectedFleetLabel =
    FLEET_OPTIONS.find((f) => f.id === mode)?.label ?? '32ft SXL / MXL';

  return (
    <>
      {/* Fixed Right-Edge Vertical "Get a Quote" Tab */}
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label="Get a Quote"
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex items-center gap-2 rounded-l-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-mono text-[11px] font-bold uppercase tracking-[0.2em] px-2.5 py-4 shadow-xl border border-r-0 border-sky-300/30 transition-all"
        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
      >
        <span>Get a Quote</span>
      </button>

      {/* Slide-Over Quote Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#060A14]/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-drawer-title"
        >
          <div className="relative w-full max-w-md h-full overflow-y-auto bg-[#0B1120] text-white border-l border-white/15 p-6 sm:p-8 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-sky-400">
                    {BRAND_NAME}
                  </div>
                  <h2
                    id="quote-drawer-title"
                    className="font-display text-2xl font-bold tracking-tight text-white mt-1"
                  >
                    Book Container Lorry
                  </h2>
                  <div className="font-mono text-[10px] text-slate-400 mt-1">
                    {HUB_LOCATION}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetAndClose}
                  aria-label="Close Quote Drawer"
                  className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-300 hover:text-white hover:border-sky-400/50 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submittedRef ? (
                <div className="mt-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-4">
                  <div className="flex items-center gap-2.5 text-emerald-400">
                    <CheckCircle2 className="h-6 w-6 shrink-0" />
                    <span className="font-mono text-xs uppercase tracking-widest font-bold">
                      Lorry Dispatch Request Logged
                    </span>
                  </div>
                  <div className="font-mono text-2xl font-bold text-white">
                    {submittedRef}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Road freight quote for{' '}
                    <strong className="text-white">{selectedFleetLabel}</strong> (
                    {loadType}, {weightTons}) from{' '}
                    <strong className="text-white">{origin}</strong> to{' '}
                    <strong className="text-white">{destination}</strong> has been
                    queued with Namakkal Dispatch.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="w-full rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm py-3 transition-colors"
                  >
                    Back to Fleet Story
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
                      1. Lorry / Container Fleet Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {FLEET_OPTIONS.map(({ id, label, sub }) => {
                        const active = mode === id;
                        const Icon = id === '40ft' ? Truck : Container;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setMode(id)}
                            className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-all ${
                              active
                                ? 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <Icon className="h-4 w-4 text-sky-400" />
                            <span className="text-[11px] font-semibold leading-tight">
                              {label}
                            </span>
                            <span className="font-mono text-[9px] text-slate-400">
                              {sub}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        2. Origin Hub
                      </label>
                      <input
                        type="text"
                        required
                        list="srt-origin-corridors"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                      <datalist id="srt-origin-corridors">
                        {ROAD_CORRIDORS.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        3. Destination Corridor
                      </label>
                      <input
                        type="text"
                        required
                        list="srt-dest-corridors"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                      <datalist id="srt-dest-corridors">
                        {ROAD_CORRIDORS.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        Load Type
                      </label>
                      <select
                        value={loadType}
                        onChange={(e) => setLoadType(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
                      >
                        <option>FTL (Full Truck Load)</option>
                        <option>PTL (Part Load)</option>
                        <option>Express Parcel</option>
                        <option>Project / ODC</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        Cargo Weight
                      </label>
                      <input
                        type="text"
                        required
                        value={weightTons}
                        onChange={(e) => setWeightTons(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        Contact Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Karthik R"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        Phone / WhatsApp or Email
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="9876543210 / dispatch@company.com"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-sm py-3.5 shadow-lg transition-colors"
                  >
                    <Package className="h-4 w-4" />
                    <span>Request Lorry Rate</span>
                  </button>
                </form>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>{BRAND_NAME}</span>
              <span>KRISH TechWorks</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
