import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { sanitizeCsvValue } from './views/shared/utils/csv-sanitize';

function sanitizeAny(value: any): any {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return sanitizeCsvValue(value);
  if (Array.isArray(value)) return value.map(sanitizeAny);
  if (typeof value === 'object') {
    const next: any = {};
    Object.keys(value).forEach((k) => (next[k] = sanitizeAny(value[k])));
    return next;
  }
  return value;
}

export function csvSanitizeInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> {
  // Sanitize request bodies to reduce risk of formula injection being persisted and later exported.
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    // Never touch multipart/form-data bodies (file uploads). Mutating these can drop files/fields.
    if (req.body instanceof FormData) {
      return next(req);
    }

    // Skip other non-plain-object bodies (Blob, ArrayBuffer, etc.).
    if (req.body && typeof req.body === 'object' && !(req.body instanceof Blob) && !(req.body instanceof ArrayBuffer)) {
      const sanitizedBody = sanitizeAny(req.body);
      req = req.clone({ body: sanitizedBody });
    }
  }

  return next(req);
}
