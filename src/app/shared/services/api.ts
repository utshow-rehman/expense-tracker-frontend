import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpEvent, HttpEventType, HttpHeaders} from '@angular/common/http';
import {environment} from '../../../environments/environment.dev';
import {map, Observable} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseUrl;

  private buildUrl(path: string, qParams?: Record<string, unknown>, overwriteBase?: string): string {
    const base = overwriteBase || this.baseUrl;
    return `${base}/${path}${this.processQuery(qParams)}`;
  }

  private getHeaders(version?: string, cache = 'false'): HttpHeaders {
    const headers: Record<string, string> = { cache };
    if (version) {headers['version'] = version;}
    return new HttpHeaders(headers);
  }

  get<T>(
    path: string,
    qParams?: Record<string, unknown>,
    version?: string,
    cache = 'false',
    base?: string
  ): Observable<T> {
    return this.http.get<T>(this.buildUrl(path, qParams, base), {
      headers: this.getHeaders(version, cache),
    });
  }

  getById<T>(path: string, id: string, qParams?: Record<string, unknown>, version?: string): Observable<T> {
    return this.get<T>(`${path}/${id}`, qParams, version);
  }

  post<T>(path: string, data: unknown, qParams?: Record<string, unknown>, version?: string): Observable<T> {
    return this.http.post<T>(this.buildUrl(path, qParams), data, {
      headers: this.getHeaders(version),
    });
  }

  put<T>(path: string, data: unknown, qParams?: Record<string, unknown>, version?: string): Observable<T> {
    return this.http.put<T>(this.buildUrl(path, qParams), data, {
      headers: this.getHeaders(version),
    });
  }

  patch<T>(path: string, data: unknown, qParams?: Record<string, unknown>, version?: string): Observable<T> {
    return this.http.patch<T>(this.buildUrl(path, qParams), data, {
      headers: this.getHeaders(version),
    });
  }

  delete<T>(path: string, id?: string, qParams?: Record<string, unknown>, version?: string): Observable<T> {
    const url = id ? `${path}/${id}` : path;
    return this.http.delete<T>(this.buildUrl(url, qParams), {
      headers: this.getHeaders(version),
    });
  }

  uploadFile<T>(
    path: string,
    file: FormData,
    qParams?: Record<string, unknown>,
    version?: string
  ): Observable<HttpEvent<T>> {
    return this.http.put<T>(this.buildUrl(path, qParams), file, {
      reportProgress: true,
      observe: 'events',
      headers: this.getHeaders(version),
    });
  }

  uploadFileWithProgress<T>(
    path: string,
    file: FormData,
    qParams?: Record<string, unknown>,
    version?: string
  ): Observable<{ progress?: number; body?: T } | HttpEvent<T> | null> {
    return this.http.post<T>(this.buildUrl(path, qParams), file, {
      reportProgress: true,
      observe: 'events',
      headers: this.getHeaders(version),
    }).pipe(
      map(event => {
        switch (event.type) {
          case HttpEventType.UploadProgress:
            return { progress: Math.round((event.loaded * 100) / (event.total || 1)) };
          case HttpEventType.Response:
            return event.body ?? null;
          default:
            return event;
        }
      })
    );
  }

  private cleanObject(obj?: Record<string, unknown>): Record<string, unknown> | undefined {
    if (!obj) {return undefined;}
    const cleaned: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== null && value !== undefined && value !== '') {
        cleaned[key] = value;
      }
    }
    return Object.keys(cleaned).length > 0 ? cleaned : undefined;
  }

  private processQuery(obj?: Record<string, unknown>): string {
    obj = this.cleanObject(obj);
    if (!obj) {return '';}
    const params = Object.entries(obj)
      .map(([key, val]) => `${key}=${val ?? ''}`)
      .join('&');
    return params ? `?${params}` : '';
  }
}
