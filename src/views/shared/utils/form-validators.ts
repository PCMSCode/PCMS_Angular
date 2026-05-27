import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Whitelist validator for common "name/text" fields:
// - Unicode letters/marks/digits (supports Hindi/Devanagari, etc.)
// - spaces
// - . , / ( ) & - _ : '
// - Devanagari danda (। ॥), ZWJ/ZWNJ
// Disallows formula-like leading characters (= + - @ tab).
export function safeTextValidator(): ValidatorFn {
  // NOTE: Uses Unicode property escapes; supported in modern browsers/runtime.
  const allowed = /^[\p{L}\p{M}\p{Nd} .,/()&\-_:’'।॥\u200C\u200D]*$/u;
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '').toString();
    if (!value) return null;

    const first = value[0];
    if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t') {
      return { unsafeText: true };
    }

    if (!allowed.test(value)) {
      return { unsafeText: true };
    }

    return null;
  };
}

export function numericOnlyValidator(): ValidatorFn {
  const re = /^[0-9]+$/;
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null;
    return re.test(String(value)) ? null : { numericOnly: true };
  };
}
