import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Microscope,
  RotateCcw,
  Sprout,
  Upload,
} from 'lucide-react';
import type { SelectedImage } from '../types/diagnosis';
import { processImageBlob } from '../utils/imageProcessor';

interface SampleSpecimen {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
  alt: string;
}

const SAMPLE_SPECIMENS: SampleSpecimen[] = [
  {
    id: 'tomato-blight',
    label: 'Tomato Leaf',
    subtitle: 'Dark target spots & yellow halo',
    imageUrl: '/src/assets/images/sample_tomato_blight_1795769723061.jpg',
    alt: 'Close-up of a tomato leaf with dark concentric blight spots and yellow margins',
  },
  {
    id: 'wheat-rust',
    label: 'Wheat Blade',
    subtitle: 'Orange-brown powdery pustules',
    imageUrl: '/src/assets/images/sample_wheat_rust_1795769723539.jpg',
    alt: 'Green wheat leaf covered in scattered orange-brown rust pustules',
  },
  {
    id: 'seed-mold',
    label: 'Maize & Bean Seeds',
    subtitle: 'Seed coat mold & discoloration',
    imageUrl: '/src/assets/images/sample_seed_rot_1795769723394.jpg',
    alt: 'Cluster of healthy and mold-damaged maize and bean seeds on neutral linen',
  },
];

interface UploadWorkspaceProps {
  selectedImage: SelectedImage | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onImageSelected: (image: SelectedImage) => void;
  onClearImage: () => void;
  onAnalyze: () => void;
  onOpenCameraModal: () => void;
  nativeCameraInputRef: React.RefObject<HTMLInputElement | null>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const UploadWorkspace: React.FC<UploadWorkspaceProps> = ({
  selectedImage,
  isAnalyzing,
  errorMessage,
  onImageSelected,
  onClearImage,
  onAnalyze,
  onOpenCameraModal,
  nativeCameraInputRef,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loadingSampleId, setLoadingSampleId] = useState<string | null>(null);
  const [brokenSamples, setBrokenSamples] = useState<Record<string, boolean>>({});

  const readFileAsSelectedImage = async (file: File) => {
    if (file.type && !file.type.startsWith('image/')) {
      return;
    }
    try {
      const processed = await processImageBlob(file, file.name);
      onImageSelected(processed);
    } catch {
      // Ignore unreadable file selection
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void readFileAsSelectedImage(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isAnalyzing) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void readFileAsSelectedImage(file);
    }
  };

  const handleLoadSample = async (sample: SampleSpecimen) => {
    if (isAnalyzing) return;
    setLoadingSampleId(sample.id);
    try {
      const response = await fetch(sample.imageUrl);
      if (!response.ok) throw new Error('Unable to load sample image');
      const blob = await response.blob();
      const processed = await processImageBlob(blob, `${sample.id}.jpg`);
      onImageSelected(processed);
    } catch {
      // Ignore sample load error
    } finally {
      setLoadingSampleId(null);
    }
  };

  return (
    <section id="diagnose" className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12">
      {/* Hidden File & Native Mobile Camera Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload plant or seed image file"
      />
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Take a photo with device camera"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Left Editorial Introduction */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="space-y-4">
            <p className="text-sm font-semibold tracking-wide text-[#14452F]">
              Agronomy Vision Lab
            </p>
            <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-[#17231C] sm:text-4xl lg:text-[2.65rem] text-balance">
              Diagnose crop and seed diseases in seconds.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#47554D]">
              Upload or capture a clear photo of an affected leaf, stem, fruit, or seed lot.
              Receive instant symptom identification, disease diagnosis, and targeted treatment
              recommendations with direct purchase links.
            </p>
          </div>

          {/* Photo Quality Checklist */}
          <div
            id="field-guide"
            className="rounded-xl border border-[#E4E2DA] bg-white p-5 space-y-3"
          >
            <h2 className="font-display text-base font-bold text-[#17231C]">
              Tips for an accurate scan
            </h2>
            <ul className="space-y-2.5 text-sm text-[#47554D]">
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#15803D] mt-0.5" aria-hidden="true" />
                <span>Photograph in bright natural daylight without harsh shadows.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#15803D] mt-0.5" aria-hidden="true" />
                <span>Fill the frame with the spotted leaf surface or damaged seed coat.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[#15803D] mt-0.5" aria-hidden="true" />
                <span>Keep the camera steady so fungal spores or rings remain sharp.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Primary Upload & Preview Focal Anchor */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex flex-1 flex-col justify-between rounded-2xl border border-[#E4E2DA] bg-white p-5 sm:p-6">
            {!selectedImage ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-10 text-center transition-colors sm:py-14 ${
                  isDragging
                    ? 'border-[#14452F] bg-[#E8F3EC]/60'
                    : 'border-[#CFCBC0] bg-[#FAF9F6] hover:border-[#14452F]/60'
                }`}
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#E8F3EC] text-[#14452F]">
                  <ImagePlus className="h-7 w-7" aria-hidden="true" />
                </div>

                <h2 className="font-display text-xl font-bold text-[#17231C]">
                  Drop a plant or seed photo here
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#47554D]">
                  Supports JPG, PNG, and WebP photos from field cameras or smartphones.
                </p>

                <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F3524] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Choose Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenCameraModal}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#14452F] bg-white px-5 py-2.5 text-sm font-semibold text-[#14452F] transition-colors hover:bg-[#E8F3EC] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Capture with Camera</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => nativeCameraInputRef.current?.click()}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#47554D] underline underline-offset-4 hover:text-[#14452F] sm:hidden cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open mobile rear camera directly</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-5">
                <div className="relative overflow-hidden rounded-xl border border-[#E4E2DA] bg-[#131C17]">
                  <img
                    src={selectedImage.dataUrl}
                    alt="Uploaded plant or seed specimen preview"
                    referrerPolicy="no-referrer"
                    className="max-h-[360px] w-full object-contain mx-auto"
                  />

                  {isAnalyzing && (
                    <div
                      aria-live="polite"
                      className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111A15]/80 p-6 text-center text-white backdrop-blur-xs"
                    >
                      <Loader2 className="h-9 w-9 animate-spin text-[#86EFAC]" aria-hidden="true" />
                      <div className="space-y-1">
                        <p className="font-display text-lg font-semibold">
                          Analyzing Specimen...
                        </p>
                        <p className="text-sm text-[#D5E3DA]">
                          Inspecting leaf lesions, discoloration, and pathology patterns.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Unboxed File Metadata + Primary Analyze Action */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5E6B63]">
                    <span className="font-medium text-[#17231C] truncate max-w-[180px]">
                      {selectedImage.fileName}
                    </span>
                    {selectedImage.width && selectedImage.height && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {selectedImage.width} × {selectedImage.height} px
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatBytes(selectedImage.fileSizeBytes)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={onClearImage}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D1C7] bg-white px-4 py-2 text-sm font-medium text-[#17231C] transition-colors hover:bg-[#F7F6F2] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Replace Photo</span>
                    </button>

                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={onAnalyze}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F3524] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <Microscope className="h-4 w-4" aria-hidden="true" />
                          <span>Analyze Photo</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
              >
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick-Test Sample Specimens */}
      <div id="samples" className="mt-10 border-t border-[#E4E2DA] pt-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#17231C]">
              Try with a sample field specimen
            </h2>
            <p className="text-sm text-[#47554D]">
              Select any sample below to load it into the analyzer if you do not have a photo on
              hand.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SAMPLE_SPECIMENS.map((sample) => {
            const isLoadingThis = loadingSampleId === sample.id;
            const isBroken = brokenSamples[sample.id];
            return (
              <button
                key={sample.id}
                type="button"
                disabled={isAnalyzing || isLoadingThis}
                onClick={() => handleLoadSample(sample)}
                className="group flex items-center gap-3.5 rounded-xl border border-[#E4E2DA] bg-white p-3 text-left transition-colors hover:border-[#14452F] disabled:opacity-60 cursor-pointer min-h-[76px]"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E4E2DA] bg-[#E8F3EC]">
                  {isBroken ? (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E8F3EC] to-[#D1E7D9] text-[#14452F]">
                      <Sprout className="h-6 w-6" aria-hidden="true" />
                    </div>
                  ) : (
                    <img
                      src={sample.imageUrl}
                      alt={sample.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenSamples((prev) => ({ ...prev, [sample.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-bold text-[#17231C] truncate">
                      {sample.label}
                    </span>
                    {isLoadingThis && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#14452F]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#5E6B63] line-clamp-2">{sample.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
