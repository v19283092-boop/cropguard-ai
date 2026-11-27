import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Bug,
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  FlaskConical,
  Leaf,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Wind,
} from 'lucide-react';
import type {
  DiagnosisReport,
  HealthStatus,
  SelectedImage,
  SeverityLevel,
} from '../types/diagnosis';

interface DiagnosisDashboardProps {
  report: DiagnosisReport;
  image: SelectedImage;
  onScanAnother: () => void;
}

function getHealthBadgeStyle(status: HealthStatus) {
  switch (status) {
    case 'Healthy':
      return {
        container: 'border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D]',
        Icon: CheckCircle2,
        label: 'Healthy',
      };
    case 'Mild Issue':
      return {
        container: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
        Icon: AlertTriangle,
        label: 'Mild Issue',
      };
    case 'Critical Disease':
      return {
        container: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
        Icon: ShieldAlert,
        label: 'Critical Disease',
      };
  }
}

function getSeverityIndicator(level: SeverityLevel) {
  switch (level) {
    case 'None':
      return { color: 'text-[#15803D]', symbol: '●', text: 'None (Healthy)' };
    case 'Low':
      return { color: 'text-[#15803D]', symbol: '●', text: 'Low Severity' };
    case 'Moderate':
      return { color: 'text-[#B45309]', symbol: '▲', text: 'Moderate Severity' };
    case 'High':
      return { color: 'text-[#C2410C]', symbol: '▲', text: 'High Severity' };
    case 'Critical':
      return { color: 'text-[#B91C1C]', symbol: '✖', text: 'Critical Severity' };
  }
}

export const DiagnosisDashboard: React.FC<DiagnosisDashboardProps> = ({
  report,
  image,
  onScanAnother,
}) => {
  const [checkedTips, setCheckedTips] = useState<Record<number, boolean>>({});

  const toggleTip = (index: number) => {
    setCheckedTips((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  if (!report.isPlantOrSeed) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#FDE68A] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <img
              src={image.dataUrl}
              alt="Uploaded photo preview"
              referrerPolicy="no-referrer"
              className="h-28 w-28 shrink-0 rounded-xl border border-[#E4E2DA] object-cover"
            />
            <div className="flex-1 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 text-sm font-semibold text-[#B45309]">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <span>Plant or Seed Not Detected</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#17231C]">
                Please upload a clear photo of a plant, leaf, or seed
              </h2>
              <p className="text-sm leading-relaxed text-[#47554D]">
                {report.nonPlantMessage ||
                  'The uploaded photo does not appear to show a crop, leaf, stem, or seed specimen. Try framing the affected plant part in natural daylight.'}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onScanAnother}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#14452F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3524] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Scan Another Plant</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const healthBadge = getHealthBadgeStyle(report.identification.healthStatus);
  const HealthIcon = healthBadge.Icon;
  const severity = getSeverityIndicator(report.diagnosis.severityLevel);

  return (
    <section
      aria-label="Diagnosis Results Dashboard"
      className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10"
    >
      {/* Top Action & Reset Bar */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E4E2DA] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#5E6B63]">
            Pathology Report · {report.identification.specimenType}
          </p>
          <h1 className="font-display text-2xl font-bold text-[#17231C] sm:text-3xl">
            Diagnostic Findings
          </h1>
        </div>

        <button
          type="button"
          onClick={onScanAnother}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#14452F] bg-white px-5 py-2.5 text-sm font-semibold text-[#14452F] transition-colors hover:bg-[#E8F3EC] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Scan Another Plant</span>
        </button>
      </div>

      {/* Section 1: Identification */}
      <div className="rounded-2xl border border-[#E4E2DA] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl border border-[#E4E2DA] bg-[#131C17] md:h-36 md:w-48">
            <img
              src={image.dataUrl}
              alt={`${report.identification.commonName} specimen`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#5E6B63]">
                  01. Identification · {report.identification.specimenType}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#17231C] sm:text-3xl">
                  {report.identification.commonName}
                </h2>
                <p className="text-sm italic text-[#47554D]">
                  {report.identification.scientificName}
                </p>
              </div>

              <div
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 ${healthBadge.container}`}
              >
                <HealthIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{healthBadge.label}</span>
              </div>
            </div>

            <p className="max-w-3xl text-sm leading-relaxed text-[#47554D] sm:text-base">
              {report.identification.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Sections 2 & 3: Detailed Observation + Disease Diagnosis */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Section 2: Detailed Observation */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#E4E2DA] bg-white p-5 sm:p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#EFECE4] pb-3">
              <Eye className="h-5 w-5 text-[#14452F]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#17231C]">
                02. Detailed Observation
              </h2>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#17231C]">
                Visual Symptoms Detected
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#47554D]">
                {report.observation.visualSymptoms.map((symptom, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14452F]"
                    />
                    <span>{symptom}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#EFECE4] pt-4">
              <h3 className="text-sm font-semibold text-[#17231C]">Likely Causes</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#47554D]">
                {report.observation.likelyCauses}
              </p>
            </div>
          </div>
        </article>

        {/* Section 3: Disease Diagnosis */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#E4E2DA] bg-white p-5 sm:p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#EFECE4] pb-3">
              <div className="flex items-center gap-2.5">
                <Bug className="h-5 w-5 text-[#14452F]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#17231C]">
                  03. Disease Diagnosis
                </h2>
              </div>
              <span className={`text-sm font-semibold whitespace-nowrap ${severity.color}`}>
                <span aria-hidden="true" className="mr-1.5">
                  {severity.symbol}
                </span>
                {severity.text}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-[#5E6B63]">Diagnosed Condition</p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#17231C]">
                {report.diagnosis.diseaseName}
              </h3>
              <p className="mt-1 font-mono text-xs text-[#47554D]">
                Causal Agent: {report.diagnosis.pathogenOrAgent}
              </p>
            </div>

            <div className="border-t border-[#EFECE4] pt-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#17231C]">
                <Wind className="h-4 w-4 text-[#47554D]" aria-hidden="true" />
                <h3>How It Spreads</h3>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#47554D]">
                {report.diagnosis.spreadMechanism}
              </p>
            </div>
          </div>
        </article>
      </div>

      {/* Sections 4 & 5: Treatment & Medicine Recommendations + Buy Online Links */}
      <div className="mt-8">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-[#14452F]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#17231C] sm:text-2xl">
              04. Treatment &amp; Medicine Recommendations
            </h2>
          </div>
          <p className="text-xs text-[#5E6B63]">
            Compare prices and verify pack strength on Amazon India or BigHaat before ordering.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {report.treatments.map((treatment, idx) => {
            const amazonUrl = `https://www.amazon.in/s?k=${encodeURIComponent(treatment.searchQuery)}`;
            const bighaatUrl = `https://www.bighaat.com/search?q=${encodeURIComponent(treatment.searchQuery)}`;

            return (
              <article
                key={idx}
                className="flex flex-col justify-between rounded-2xl border border-[#E4E2DA] bg-white p-5"
              >
                <div className="space-y-3.5">
                  <div>
                    <p className="text-xs font-medium text-[#14452F]">
                      {treatment.treatmentType}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#17231C]">
                      {treatment.activeIngredient}
                    </h3>
                    {treatment.commercialNames.length > 0 && (
                      <p className="mt-1 text-xs text-[#5E6B63]">
                        Common Brands: {treatment.commercialNames.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#EFECE4] pt-3">
                    <p className="text-xs font-semibold text-[#17231C]">
                      Dosage &amp; Application
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#47554D]">
                      {treatment.dosageAndApplication}
                    </p>
                  </div>
                </div>

                {/* Section 5: Buy Medicine Links */}
                <div className="mt-5 border-t border-[#EFECE4] pt-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#17231C]">
                    <ShoppingBag className="h-3.5 w-3.5 text-[#14452F]" aria-hidden="true" />
                    <span>Buy Online</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#D4D1C7] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#17231C] transition-colors hover:border-[#14452F] hover:bg-[#E8F3EC] whitespace-nowrap"
                    >
                      <span>Amazon India</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <a
                      href={bighaatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#14452F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3524] whitespace-nowrap"
                    >
                      <span>BigHaat</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Section 6: Preventive Care Tips Checklist */}
      <div className="mt-8 rounded-2xl border border-[#E4E2DA] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-1 border-b border-[#EFECE4] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#14452F]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#17231C]">
              05. Preventive Care Checklist
            </h2>
          </div>
          <p className="text-xs text-[#5E6B63]">
            Tap steps below to track field prevention actions
          </p>
        </div>

        <ul className="mt-4 divide-y divide-[#EFECE4]">
          {report.preventiveTips.map((tip, idx) => {
            const isChecked = Boolean(checkedTips[idx]);
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => toggleTip(idx)}
                  aria-pressed={isChecked}
                  className="flex min-h-[48px] w-full items-start gap-3.5 py-3 text-left transition-colors hover:bg-[#FAF9F6] px-2 rounded-lg cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      isChecked
                        ? 'border-[#14452F] bg-[#14452F] text-white'
                        : 'border-[#B9B5A8] bg-white'
                    }`}
                  >
                    {isChecked && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span
                    className={`text-sm leading-relaxed ${
                      isChecked ? 'text-[#5E6B63] line-through' : 'text-[#17231C]'
                    }`}
                  >
                    {tip}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#EFECE4] pt-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm text-[#47554D]">
            <Leaf className="h-4 w-4 text-[#14452F]" aria-hidden="true" />
            <span>Need to check another leaf, fruit, or seed sample?</span>
          </div>
          <button
            type="button"
            onClick={onScanAnother}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F3524] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Scan Another Plant</span>
          </button>
        </div>
      </div>
    </section>
  );
};
