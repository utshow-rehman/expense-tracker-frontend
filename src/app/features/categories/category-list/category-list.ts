import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { rxResource } from '@angular/core/rxjs-interop';
import { Category, CategoryService } from '../category.service';
import { ApiService } from '../../../shared/services/api';
import { CategoryFormComponent } from '../category-form/category-form.component';
import {
  ActionType,
  PaginationMode,
  TableAction,
  TableColumn,
  TableComponent,
  TableSettings
} from '../../../shared/components/table/table';

@Component({
  selector: 'app-category-list',
  imports: [TableComponent, MatButtonModule],
  templateUrl: './category-list.html',
  providers: [ApiService, CategoryService],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoryList {
  private categoryService = inject(CategoryService);
  private dialog = inject(MatDialog);
  private readonly refreshTrigger = signal(0);

  readonly categoriesResource = rxResource({
    params: () => ({ refresh: this.refreshTrigger() }),
    stream: () => this.categoryService.getCategories()
  });

  readonly categories = computed(() => this.categoriesResource.value() || []);

  readonly tableSettings: TableSettings = {
    paginationMode: PaginationMode.Frontend,
    showPagination: true,
    emptyMessage: 'No categories found',
    loading: false,
    error: null,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' }
    ],
    showActions: true,
    actions: [
      { type: ActionType.Edit, tooltip: 'Edit category' },
      { type: ActionType.Delete, tooltip: 'Delete category' },
      { type: ActionType.Detail, tooltip: 'View details' }
    ],
    actionColumnWidth: '120px'
  };

  readonly isLoading = computed(() => this.categoriesResource.isLoading());
  readonly error = computed(() => {
    const err = this.categoriesResource.error();
    return err ? err.message || 'Unknown error' : null;
  });

  readonly settings = computed<TableSettings>(() => ({
    ...this.tableSettings,
    loading: this.isLoading(),
    error: this.error()
  }));

  openCreateModal(): void {
    const dialogRef = this.dialog.open(CategoryFormComponent, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.refreshTrigger.update(value => value + 1);
      }
    });
  }

  onActionClick(event: { action: ActionType; row: Category }): void {
    const { action, row } = event;

    switch (action) {
      case ActionType.Edit:
        this.openEditModal(row);
        break;
      case ActionType.Delete:
        this.handleDelete(row);
        break;
      case ActionType.Detail:
        this.handleDetail(row);
        break;
    }
  }

  private openEditModal(category: Category): void {
    const dialogRef = this.dialog.open(CategoryFormComponent, {
      width: '500px',
      data: category
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.refreshTrigger.update(value => value + 1);
      }
    });
  }

  private handleDelete(category: Category): void {
    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      // TODO: Implement delete API call
      console.log('Delete category:', category);
      this.refreshTrigger.update(value => value + 1);
    }
  }

  private handleDetail(category: Category): void {
    // TODO: Implement detail view
    console.log('View category details:', category);
  }
}
