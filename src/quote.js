export const validQuoteDuration = n => Number.isFinite(n) && n >= 0.5 && n <= 600 && Number(n.toFixed(2)) === n;
export const validQuoteQuantity = n => Number.isSafeInteger(n) && n >= 1 && n <= 100;
