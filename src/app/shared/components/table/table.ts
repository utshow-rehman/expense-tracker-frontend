import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal
} from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

export const ActionType = {
  Edit: 'edit',
  Delete: 'delete',
  Detail: 'detail',
  View: 'view',
  Archive: 'archive',
  Restore: 'restore',
  Clone: 'clone'
} as const;

export type ActionType = typeof ActionType[keyof typeof ActionType];

export interface TableAction {
  type: ActionType;
  label?: string;
  icon?: string;
  disabled?: boolean | ((row: unknown) => boolean);
  visible?: boolean | ((row: unknown) => boolean);
  tooltip?: string;
}

export const PaginationMode = {
  Frontend: 'frontend',
  Backend: 'backend'
} as const;

export type PaginationMode = typeof PaginationMode[keyof typeof PaginationMode];

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

export interface TableSettings {
  // Pagination settings
  paginationMode?: PaginationMode;
  pageSize?: number;
  pageSizeOptions?: number[];
  showPagination?: boolean;
  totalRecords?: number; // Required for backend pagination
  
  // General settings
  emptyMessage?: string;
  loading?: boolean;
  error?: string | null;
  
  // table columns
  columns?: TableColumn[];

  // Action column settings
  showActions?: boolean;
  actions?: TableAction[];
  actionColumnWidth?: string;
}

export interface PageChangeEvent {
  page: number;
  pageSize: number;
}

@Component({
  selector: 'app-table',
  imports: [
    CommonModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    FormsModule
  ],
  templateUrl: './table.html',
  styleUrl: './table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TableComponent<T extends object = object> {
  // Inputs
  readonly data = input.required<T[]>();
  readonly settings = input<TableSettings>({
    paginationMode: PaginationMode.Frontend,
    pageSize: 10,
    pageSizeOptions: [5, 10, 20, 50],
    showPagination: true,
    emptyMessage: 'No data available',
    loading: false,
    error: null,
    showActions: false,
    actions: [
      { type: ActionType.Edit },
      { type: ActionType.Delete },
      { type: ActionType.Detail }
    ],
    actionColumnWidth: '120px'
  });

  // Outputs
  readonly pageChange = output<PageChangeEvent>();
  readonly actionClick = output<{ action: ActionType; row: T }>();

  // Pagination state
  readonly currentPage = signal(0);
  readonly pageSize = signal(10);

  // Computed values
  readonly columns = computed(() => 
    this.settings().columns || []
  );

  readonly displayedColumns = computed(() => {
    const cols = this.columns().map(col => col.key);
    if (this.settings().showActions) {
      cols.push('actions');
    }
    return cols;
  });

  readonly paginationMode = computed(() => 
    this.settings().paginationMode || PaginationMode.Frontend
  );

  readonly isFrontendPagination = computed(() => 
    this.paginationMode() === PaginationMode.Frontend
  );

  readonly paginatedData = computed(() => {
    if (this.isFrontendPagination()) {
      const allData = this.data();
      const size = this.pageSize();
      const page = this.currentPage();
      const start = page * size;
      const end = start + size;
      return allData.slice(start, end);
    }
    // For backend pagination, return data as-is
    return this.data();
  });

  readonly dataSource = computed(() => 
    new MatTableDataSource<T>(this.paginatedData())
  );

  readonly totalRecords = computed(() => {
    if (this.isFrontendPagination()) {
      return this.data().length;
    }
    // For backend pagination, use totalRecords from settings
    return this.settings().totalRecords || 0;
  });

  readonly totalPages = computed(() => 
    Math.ceil(this.totalRecords() / this.pageSize())
  );

  readonly pageStart = computed(() => {
    const total = this.totalRecords();
    if (total === 0) {
      return 0;
    }
    return this.currentPage() * this.pageSize() + 1;
  });

  readonly pageEnd = computed(() => {
    const total = this.totalRecords();
    const end = (this.currentPage() + 1) * this.pageSize();
    return Math.min(end, total);
  });

  readonly pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      for (let i = 0; i < total; i++) {
        pages.push(i);
      }
    } else {
      pages.push(0);

      if (current > 2) {
        pages.push(-1); // ellipsis
      }

      const start = Math.max(1, current - 1);
      const end = Math.min(total - 2, current + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (current < total - 3) {
        pages.push(-1); // ellipsis
      }

      pages.push(total - 1);
    }

    return pages;
  });

  readonly availableActions = computed(() => 
    this.settings().actions || [
      { type: ActionType.Edit },
      { type: ActionType.Delete },
      { type: ActionType.Detail }
    ]
  );

  readonly defaultActionIcons: Record<ActionType, string> = {
    [ActionType.Edit]: 'edit',
    [ActionType.Delete]: 'delete',
    [ActionType.Detail]: 'info',
    [ActionType.View]: 'visibility',
    [ActionType.Archive]: 'archive',
    [ActionType.Restore]: 'restore',
    [ActionType.Clone]: 'content_copy'
  };

  constructor() {
    // Initialize page size from settings
    const settings = this.settings();
    if (settings.pageSize) {
      this.pageSize.set(settings.pageSize);
    }
  }

  // Pagination methods
  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      this.emitPageChange();
    }
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1);
      this.emitPageChange();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1);
      this.emitPageChange();
    }
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize.set(newSize);
    this.currentPage.set(0);
    this.emitPageChange();
  }

  private emitPageChange(): void {
    this.pageChange.emit({
      page: this.currentPage(),
      pageSize: this.pageSize()
    });
  }

  onActionClick(action: TableAction, row: T): void {
    this.actionClick.emit({ action: action.type, row });
  }

  // Get cell value
  getCellValue(row: T, key: string): unknown {
    return (row as Record<string, unknown>)[key];
  }

  // Get action icon
  getActionIcon(action: TableAction): string {
    return action.icon || this.defaultActionIcons[action.type];
  }

  // Check if action is disabled
  isActionDisabled(action: TableAction, row: T): boolean {
    if (typeof action.disabled === 'function') {
      return action.disabled(row);
    }
    return action.disabled ?? false;
  }

  // Check if action is visible
  isActionVisible(action: TableAction, row: T): boolean {
    if (typeof action.visible === 'function') {
      return action.visible(row);
    }
    return action.visible ?? true;
  }
}
