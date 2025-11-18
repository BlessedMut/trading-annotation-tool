import { AnnotationSet } from '../types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export const validateAnnotation = (annotation: Partial<AnnotationSet>): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check required fields
  if (!annotation.entryPrice) {
    errors.push('Entry price is required');
  }

  if (!annotation.takeProfitPrice) {
    errors.push('Take profit price is required');
  }

  if (!annotation.stopLossPrice) {
    errors.push('Stop loss price is required');
  }

  if (!annotation.direction) {
    errors.push('Direction (long/short) is required');
  }

  // If all required fields are present, validate logic
  if (annotation.entryPrice && annotation.takeProfitPrice && annotation.stopLossPrice && annotation.direction) {
    const { entryPrice, takeProfitPrice, stopLossPrice, direction } = annotation;

    if (direction === 'long') {
      // For longs: TP should be above entry, SL should be below entry
      if (takeProfitPrice <= entryPrice) {
        errors.push('Take profit must be above entry price for long positions');
      }

      if (stopLossPrice >= entryPrice) {
        errors.push('Stop loss must be below entry price for long positions');
      }
    } else if (direction === 'short') {
      // For shorts: TP should be below entry, SL should be above entry
      if (takeProfitPrice >= entryPrice) {
        errors.push('Take profit must be below entry price for short positions');
      }

      if (stopLossPrice <= entryPrice) {
        errors.push('Stop loss must be above entry price for short positions');
      }
    }

    // Calculate R:R ratio
    const risk = Math.abs(entryPrice - stopLossPrice);
    const reward = Math.abs(takeProfitPrice - entryPrice);
    const rrRatio = risk > 0 ? reward / risk : 0;

    if (rrRatio < 1) {
      warnings.push(`R:R ratio is ${rrRatio.toFixed(2)}:1 - Consider improving to at least 1:1`);
    }

    if (rrRatio < 0.5) {
      warnings.push('R:R ratio is very poor - This trade has unfavorable risk/reward');
    }

    // Warn if TP or SL are too close (less than 5 pips for forex)
    const tpPips = Math.abs(takeProfitPrice - entryPrice) * 10000;
    const slPips = Math.abs(entryPrice - stopLossPrice) * 10000;

    if (tpPips < 5) {
      warnings.push('Take profit is very close to entry (< 5 pips)');
    }

    if (slPips < 5) {
      warnings.push('Stop loss is very close to entry (< 5 pips)');
    }

    // Warn if TP or SL are very far (> 500 pips for forex)
    if (tpPips > 500) {
      warnings.push('Take profit is very far from entry (> 500 pips)');
    }

    if (slPips > 500) {
      warnings.push('Stop loss is very far from entry (> 500 pips)');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
};

export const calculateRRRatio = (entry: number, tp: number, sl: number): number => {
  const risk = Math.abs(entry - sl);
  const reward = Math.abs(tp - entry);
  return risk > 0 ? reward / risk : 0;
};

export const calculatePips = (price1: number, price2: number): number => {
  return Math.abs(price1 - price2) * 10000;
};

export const formatPrice = (price: number, decimals: number = 5): string => {
  return price.toFixed(decimals);
};

export const formatPips = (pips: number, decimals: number = 1): string => {
  return pips.toFixed(decimals);
};
