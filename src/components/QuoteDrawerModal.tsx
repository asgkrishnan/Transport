import { useState, type FormEvent } from 'react';
import { CheckCircle2, Package, Plane, Ship, Truck, X } from 'lucide-react';

export type FreightMode = 'road' | 'ocean' | 'air';

interface QuoteDrawerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: FreightMode;
}

export function QuoteDrawerModal({
  open,
  onOpenChange,
  defaultMode = 'ocean',
}: QuoteDrawerModalProps) {
  const [mode, setMode] = useState<FreightMode>(defaultMode);
  const [origin, setOrigin] = useState('Chennai Port (INMAA)');
  const [destination, setDestination] = useState('Rotterdam (NLRTM)');
  const [cargoUnit, setCargoUnit] = useState('40ft High Cube');
  const [weightKg, setWeightKg] = useState('18,500 kg');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const refId = `VLX-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refId);
  };

  const resetAndClose = () => {
    setSubmittedRef(null);
    onOpenChange(false);
  };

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
                  <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-sky-400">
                    VELOX FREIGHT DESK
                  </div>
                  <h2
                    id="quote-drawer-title"
                    className="font-display text-2xl font-bold tracking-tight text-white mt-1"
                  >
                    Instant Freight Quote
                  </h2>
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
                      Quote Request Logged
                    </span>
                  </div>
                  <div className="font-mono text-2xl font-bold text-white">
                    {submittedRef}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Rate sheet for{' '}
                    <strong className="text-white">
                      {mode === 'road'
                        ? 'Road Fleet'
                        : mode === 'ocean'
                          ? 'FCL Ocean'
                          : 'Air Freight'}
                    </strong>{' '}
                    ({cargoUnit}, {weightKg}) from{' '}
                    <strong className="text-white">{origin}</strong> to{' '}
                    <strong className="text-white">{destination}</strong> is ready for
                    dispatch review.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="w-full rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm py-3 transition-colors"
                  >
                    Back to Scroll Story
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
                      1. Shipment Mode
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'road', label: 'Road Fleet', Icon: Truck },
                          { id: 'ocean', label: 'FCL Ocean', Icon: Ship },
                          { id: 'air', label: 'Air Freight', Icon: Plane },
                        ] as const
                      ).map(({ id, label, Icon }) => {
                        const active = mode === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setMode(id)}
                            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-all ${
                              active
                                ? 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <Icon className="h-4 w-4 text-sky-400" />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        2. Origin Hub / Port
                      </label>
                      <input
                        type="text"
                        required
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        3. Destination Hub / Port
                      </label>
                      <input
                        type="text"
                        required
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        Container / Unit
                      </label>
                      <select
                        value={cargoUnit}
                        onChange={(e) => setCargoUnit(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
                      >
                        <option>20ft Standard</option>
                        <option>40ft High Cube</option>
                        <option>40ft Reefer</option>
                        <option>LTL / Palletized</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5">
                        Gross Weight
                      </label>
                      <input
                        type="text"
                        required
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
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
                        Work Email or WhatsApp
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="logistics@company.com"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#060A14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-sm py-3.5 shadow-lg transition-colors"
                  >
                    <Package className="h-4 w-4" />
                    <span>Generate Transparent Quote</span>
                  </button>
                </form>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>VELOX · 2027 EDITION</span>
              <span>KRISH TechWorks</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
