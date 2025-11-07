import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { rxResource } from '@angular/core/rxjs-interop';
import { Category, CategoryService } from '../category.service';
import { ApiService } from '../../../shared/services/api';
import { CategoryFormComponent } from '../category-form/category-form.component';

@Component({
  selector: 'app-category-list',
  imports: [MatTableModule, MatButtonModule, MatIconModule, FormsModule],
  templateUrl: './category-list.html',
  providers: [ApiService, CategoryService],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoryList {
  displayedColumns: string[] = ['name', 'description'];

  private categoryService = inject(CategoryService);
  private dialog = inject(MatDialog);
  private readonly refreshTrigger = signal(0);

  readonly currentPage = signal(0);
  readonly pageSize = signal(10);

  readonly categoriesResource = rxResource({
    params: () => ({ refresh: this.refreshTrigger() }),
    stream: () => this.categoryService.getCategories()
  });

  readonly dataSource = signal(new MatTableDataSource<Category>([]));
  
  readonly paginatedData = computed(() => {
    const data = this.categoriesResource.value() || [];
    const start = this.currentPage() * this.pageSize();
    const end = start + this.pageSize();
    const newDataSource = new MatTableDataSource<Category>(data.slice(start, end));
    return newDataSource;
  });

  constructor() {
    // Update dataSource reactively when categories are loaded or pagination changes
    effect(() => {
      this.dataSource.set(this.paginatedData());
    });
  }

  getTotalRecords(): number {
    return this.categoriesResource.value()?.length || 0;
  }

  getTotalPages(): number {
    const total = this.getTotalRecords();
    return Math.ceil(total / this.pageSize());
  }

  getPageStart(): number {
    const total = this.getTotalRecords();
    if (total === 0) {
      return 0;
    }
    return this.currentPage() * this.pageSize() + 1;
  }

  getPageEnd(): number {
    const total = this.getTotalRecords();
    const end = (this.currentPage() + 1) * this.pageSize();
    return Math.min(end, total);
  }

  getPageNumbers(): number[] {
    const total = this.getTotalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 0; i < total; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(0);

      if (current > 2) {
        pages.push(-1); // ellipsis
      }

      // Show pages around current
      const start = Math.max(1, current - 1);
      const end = Math.min(total - 2, current + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (current < total - 3) {
        pages.push(-1); // ellipsis
      }

      // Always show last page
      pages.push(total - 1);
    }

    return pages;
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.getTotalPages()) {
      this.currentPage.set(page);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.getTotalPages() - 1) {
      this.currentPage.update(p => p + 1);
    }
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize.set(newSize);
    this.currentPage.set(0);
  }

  openCreateModal(): void {
    const dialogRef = this.dialog.open(CategoryFormComponent, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the categories list
        this.refreshTrigger.update(value => value + 1);
      }
    });
  }
}
