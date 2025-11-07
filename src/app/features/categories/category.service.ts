import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../shared/services/api';

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface CreateCategoryRequest {
  name: string;
  description: string;
}

@Injectable()
export class CategoryService {
  private api = inject(ApiService);

  getCategories(): Observable<Category[]> {
    return this.api.get<Category[]>('api/categories');
  }

  createCategory(data: CreateCategoryRequest): Observable<Category> {
    return this.api.post<Category>('api/categories', data);
  }
}

