import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export default function Accordion({ items = [], dark = false }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item._id || item.question}
            className={`rounded-2xl border transition-colors ${
              dark
                ? 'bg-navy-900/70 border-white/10 hover:border-brand-blue/40'
                : 'bg-white border-slate-200/80 shadow-card hover:border-brand-blue/40'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left"
            >
              <span className={`font-semibold text-base sm:text-lg ${dark ? 'text-white' : 'text-navy-900'}`}>
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                  isOpen ? 'rotate-180 text-brand-blue' : dark ? 'text-slate-400' : 'text-slate-500'
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className={`px-6 pb-5 text-sm sm:text-base leading-relaxed ${dark ? 'text-slate-300' : 'text-brand-muted'}`}>
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
