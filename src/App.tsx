import { useState } from 'react';
import { ScrollStoryStage } from './components/ScrollStoryStage';
import { QuoteDrawerModal } from './components/QuoteDrawerModal';

export function App() {
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <main className="relative min-h-screen bg-[#F5F3EE] text-[#060A14]">
      <ScrollStoryStage onOpenQuote={() => setQuoteOpen(true)} />
      <QuoteDrawerModal open={quoteOpen} onOpenChange={setQuoteOpen} />
    </main>
  );
}
