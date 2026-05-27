export function sanitizeCsvValue(val: string): string {
  const trimmed = val ?? '';
  if (!trimmed) return trimmed;

  const first = trimmed[0];
  // Prevent formula injection in Excel/Sheets/LibreOffice.
  // If a cell begins with =,+,-,@ or a tab, prefix with a single quote.
  if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t') {
    return `'${trimmed}`;
  }
  return trimmed;
}

