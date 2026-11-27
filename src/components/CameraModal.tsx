import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
  onFallbackNativeCamera: () => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  onFallbackNativeCamera,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    setCameraError(null);
    setIsStarting(true);

    async function initCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!cancelled) {
          setCameraError('Live camera streaming is unavailable in this browser. Use device camera upload instead.');
          setIsStarting(false);
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1600 },
            height: { ideal: 1200 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsStarting(false);
      } catch {
        if (!cancelled) {
          setCameraError(
            'Camera permission was denied or no camera was found. You can still use your device camera or choose a photo.'
          );
          setIsStarting(false);
        }
      }
    }

    initCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onCapture(dataUrl);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E4E2DA] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E4E2DA] px-5 py-4">
          <h2 id="camera-modal-title" className="font-display text-lg font-bold text-[#17231C]">
            Capture Plant or Seed Photo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#47554D] hover:bg-[#F1EFE9] hover:text-[#17231C] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {cameraError ? (
            <div className="rounded-xl border border-[#E4E2DA] bg-[#F7F6F2] p-6 text-center">
              <Camera className="mx-auto mb-3 h-10 w-10 text-[#47554D]" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-[#47554D]">{cameraError}</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onFallbackNativeCamera();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3524] cursor-pointer"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Open Device Camera / Files</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D4D1C7] bg-white px-5 py-2.5 text-sm font-medium text-[#17231C] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#111A15]">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
                {isStarting && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#111A15]/80 text-sm text-white">
                    Starting camera...
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onFallbackNativeCamera();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D1C7] bg-white px-4 py-2 text-sm font-medium text-[#17231C] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Use File Picker</span>
                </button>

                <button
                  type="button"
                  disabled={isStarting}
                  onClick={handleCaptureFrame}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3524] disabled:opacity-50 cursor-pointer"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Capture Photo</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
