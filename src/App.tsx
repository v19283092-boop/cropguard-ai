/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState } from 'react';
import { CameraModal } from './components/CameraModal';
import { DiagnosisDashboard } from './components/DiagnosisDashboard';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { UploadWorkspace } from './components/UploadWorkspace';
import type { DiagnosisReport, SelectedImage } from './types/diagnosis';

export default function App() {
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [diagnosisReport, setDiagnosisReport] = useState<DiagnosisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageSelected = (image: SelectedImage) => {
    setSelectedImage(image);
    setDiagnosisReport(null);
    setErrorMessage(null);
  };

  const handleClearOrReset = () => {
    setSelectedImage(null);
    setDiagnosisReport(null);
    setErrorMessage(null);
    setIsAnalyzing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCameraCapture = (dataUrl: string) => {
    const img = new Image();
    img.onload = () => {
      handleImageSelected({
        dataUrl,
        mimeType: 'image/jpeg',
        fileName: `camera-capture-${Date.now()}.jpg`,
        fileSizeBytes: Math.round((dataUrl.length * 3) / 4),
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.onerror = () => {
      handleImageSelected({
        dataUrl,
        mimeType: 'image/jpeg',
        fileName: `camera-capture-${Date.now()}.jpg`,
        fileSizeBytes: Math.round((dataUrl.length * 3) / 4),
      });
    };
    img.src = dataUrl;
  };

  const handleAnalyzePhoto = async () => {
    if (!selectedImage || isAnalyzing) return;
    setIsAnalyzing(true);
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 60000);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage.dataUrl,
          mimeType: selectedImage.mimeType,
        }),
        signal: controller.signal,
      });

      const rawText = await response.text();
      let payload: { diagnosis?: DiagnosisReport; error?: string } = {};
      if (rawText) {
        try {
          payload = JSON.parse(rawText) as { diagnosis?: DiagnosisReport; error?: string };
        } catch {
          throw new Error(
            response.status === 413
              ? 'Photo file is too large for upload. Please try a smaller or cropped image.'
              : `Server returned an unexpected response (HTTP ${response.status}). Please try again.`
          );
        }
      }

      if (!response.ok || !payload.diagnosis) {
        throw new Error(
          payload.error || 'Unable to analyze the image right now. Please try again.'
        );
      }

      setDiagnosisReport(payload.diagnosis);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage('Analysis took too long and timed out. Please try again with a clear photo.');
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : 'Network error while contacting diagnostic service.';
        setErrorMessage(msg);
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  const handleNavigateSection = (sectionId: string) => {
    if (diagnosisReport) {
      setDiagnosisReport(null);
      setErrorMessage(null);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#17231C]">
      <Header
        onNewScan={handleClearOrReset}
        onNavigateSection={handleNavigateSection}
        hasActiveResult={Boolean(diagnosisReport)}
      />

      <main className="flex-1">
        {diagnosisReport && selectedImage ? (
          <DiagnosisDashboard
            report={diagnosisReport}
            image={selectedImage}
            onScanAnother={handleClearOrReset}
          />
        ) : (
          <UploadWorkspace
            selectedImage={selectedImage}
            isAnalyzing={isAnalyzing}
            errorMessage={errorMessage}
            onImageSelected={handleImageSelected}
            onClearImage={handleClearOrReset}
            onAnalyze={handleAnalyzePhoto}
            onOpenCameraModal={() => setIsCameraModalOpen(true)}
            nativeCameraInputRef={nativeCameraInputRef}
          />
        )}
      </main>

      <Footer />

      <CameraModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={handleCameraCapture}
        onFallbackNativeCamera={() => nativeCameraInputRef.current?.click()}
      />
    </div>
  );
}
