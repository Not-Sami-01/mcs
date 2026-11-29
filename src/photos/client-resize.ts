import { PHOTO_LIMITS } from '../cms/limits';

/**
 * Browser-side photo preparation (CP-6.3, docs/STORAGE.md §5 step 1).
 *
 * A phone photo is several megabytes; resizing here keeps the upload small on
 * slow connections and under hosting body limits. This is convenience only —
 * the server re-checks and re-encodes everything it receives.
 */
export async function resizePhoto(
  file: File,
  maxDimension = PHOTO_LIMITS.maxDimension,
  quality = 0.82,
): Promise<Blob | null> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') return null;

  let bitmap: ImageBitmap | null = null;

  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return null;

    // White background so a transparent PNG does not turn black in the JPEG.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality),
    );
  } catch {
    return null;
  } finally {
    bitmap?.close();
  }
}
