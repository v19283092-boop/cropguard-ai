import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-[#E4E2DA] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 rounded-xl border border-[#E4E2DA] bg-[#F7F6F2] p-4 sm:flex-row sm:items-start sm:gap-4 sm:p-5">
          <ShieldAlert
            className="h-5 w-5 shrink-0 text-[#B45309] mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#17231C]">
              Agricultural Safety &amp; Dosage Disclaimer
            </p>
            <p className="text-sm leading-relaxed text-[#47554D]">
              CropGuard AI provides AI-assisted visual plant and seed diagnostics for preliminary
              guidance. Always verify chemical formulations, exact dilution dosages, crop approvals,
              and pre-harvest safety intervals with a qualified local agricultural officer or
              extension specialist before mixing or spraying.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-[#5E6B63] sm:flex-row sm:items-center">
          <p className="font-medium text-[#17231C]">CropGuard AI</p>
          <p>
            Field &amp; Seed Pathology Assistant · Wear protective gloves and eye gear when
            handling crop protection inputs.
          </p>
        </div>
      </div>
    </footer>
  );
};
