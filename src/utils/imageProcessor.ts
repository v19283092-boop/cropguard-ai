import type { SelectedImage } from '../types/diagnosis';

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.88;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode this image file.'));
    img.src = src;
  });
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(blob);
  });
}

export async function processImageBlob(
  blob: Blob,
  fileName: string
): Promise<SelectedImage> {
  const rawDataUrl = await readAsDataUrl(blob);

  try {
    const img = await loadImageElement(rawDataUrl);
    const origW = img.naturalWidth || 0;
    const origH = img.naturalHeight || 0;

    if (origW === 0 || origH === 0) {
      throw new Error('Image dimensions are empty.');
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(origW, origH));
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));

    // Compress large photos or non-standard formats into a clean JPEG for fast, reliable upload
    const shouldReencode =
      scale < 1 ||
      blob.size > 1.5 * 1024 * 1024 ||
      (blob.type !== 'image/jpeg' && blob.type !== 'image/png' && blob.type !== 'image/webp');

    if (!shouldReencode) {
      return {
        dataUrl: rawDataUrl,
        mimeType: blob.type || 'image/jpeg',
        fileName,
        fileSizeBytes: blob.size,
        width: origW,
        height: origH,
      };
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        dataUrl: rawDataUrl,
        mimeType: blob.type || 'image/jpeg',
        fileName,
        fileSizeBytes: blob.size,
        width: origW,
        height: origH,
      };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const optimizedDataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    const approxBytes = Math.round((optimizedDataUrl.length * 3) / 4);

    return {
      dataUrl: optimizedDataUrl,
      mimeType: 'image/jpeg',
      fileName,
      fileSizeBytes: approxBytes,
      width: targetW,
      height: targetH,
    };
  } catch {
    // Fallback if canvas decoding isn't supported for this format (e.g. HEIC on non-Safari browsers)
    return {
      dataUrl: rawDataUrl,
      mimeType: blob.type || 'image/jpeg',
      fileName,
      fileSizeBytes: blob.size,
    };
  }
}
