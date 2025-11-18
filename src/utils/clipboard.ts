import { AnnotationSet } from '../types';

let clipboard: AnnotationSet | null = null;

export const copyAnnotation = (annotation: AnnotationSet): void => {
  clipboard = { ...annotation };
  console.log('Annotation copied to clipboard');
};

export const pasteAnnotation = (offsetTime?: number): Partial<AnnotationSet> | null => {
  if (!clipboard) {
    console.warn('No annotation in clipboard');
    return null;
  }

  // Create a new annotation based on clipboard with new ID
  const pasted: Partial<AnnotationSet> = {
    ...clipboard,
    id: `annotation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  // If offsetTime provided, adjust the time
  if (offsetTime) {
    const originalTime = new Date(clipboard.entryTime).getTime();
    pasted.entryTime = new Date(originalTime + offsetTime).toISOString();

    if (clipboard.entryTimeEnd) {
      const originalEndTime = new Date(clipboard.entryTimeEnd).getTime();
      pasted.entryTimeEnd = new Date(originalEndTime + offsetTime).toISOString();
    }
  }

  console.log('Annotation pasted from clipboard');
  return pasted;
};

export const hasClipboardContent = (): boolean => {
  return clipboard !== null;
};

export const clearClipboard = (): void => {
  clipboard = null;
  console.log('Clipboard cleared');
};

export const duplicateAnnotation = (annotation: AnnotationSet, offsetPips: number = 10): Partial<AnnotationSet> => {
  const pipOffset = offsetPips / 10000; // Convert pips to price

  return {
    ...annotation,
    id: `annotation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    entryPrice: annotation.entryPrice + pipOffset,
    takeProfitPrice: annotation.takeProfitPrice + pipOffset,
    stopLossPrice: annotation.stopLossPrice + pipOffset,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
};
