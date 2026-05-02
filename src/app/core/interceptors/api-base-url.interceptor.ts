import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const apiBaseUrlInterceptor: HttpInterceptorFn = (req, next) => {
  // Skip if the request already has a full URL (starts with http:// or https://)
  if (req.url.startsWith('http://') || req.url.startsWith('https://')) {
    return next(req);
  }

  // Prepend the base URL to relative URLs
  // Ensure the URL starts with '/' for proper concatenation
  const url = req.url.startsWith('/') ? req.url : `/${req.url}`;
  const apiUrl = `${environment.apiBaseUrl}${url}`;
  const clonedRequest = req.clone({
    url: apiUrl
  });

  return next(clonedRequest);
};
