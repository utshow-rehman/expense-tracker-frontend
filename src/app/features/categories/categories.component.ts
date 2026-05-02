import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { CategoryService } from './category.service';
import { Category } from '../../core/models/category.interface';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, finalize, of } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { Button } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';

@Component({
  selector: 'app-categories',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    Button,
    ConfirmDialog,
    Dialog,
    InputText,
    Textarea
  ],
  providers: [ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './categories.component.html'
})
export class CategoriesComponent {
  private readonly categoryService = inject(CategoryService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly fb = inject(FormBuilder);

  /** Shared layout for add / update dialogs */
  readonly categoryDialogBreakpoints = { '575px': '94vw' };
  readonly categoryDialogStyle = { width: 'min(92vw, 45rem)' };

  readonly categoriesData = toSignal(
    this.categoryService.getCategories().pipe(
      catchError((err) => {
        this.error.set(
          err instanceof HttpErrorResponse ? err.message || 'Failed to load categories' : 'Failed to load categories'
        );
        this.loading.set(false);
        return of(undefined);
      })
    ),
    { initialValue: undefined as Category[] | undefined }
  );

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deleteError = signal<string | null>(null);
  readonly rowsPerPage = signal(10);

  readonly categories = signal<Category[]>([]);

  readonly addDialogVisible = signal(false);
  readonly addSaving = signal(false);
  readonly addFormError = signal<string | null>(null);

  readonly addForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(2000)]]
  });

  readonly editDialogVisible = signal(false);
  readonly editSaving = signal(false);
  readonly editFormError = signal<string | null>(null);
  private readonly editingCategoryId = signal<number | null>(null);

  readonly editForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(2000)]]
  });

  constructor() {
    effect(() => {
      const data = this.categoriesData();
      if (data === undefined) {
        return;
      }
      this.categories.set(data);
      this.loading.set(false);
    });
  }

  openAddDialog(): void {
    this.addFormError.set(null);
    this.deleteError.set(null);
    this.addForm.reset();
    this.addDialogVisible.set(true);
  }

  closeAddDialog(): void {
    this.resetAddDialogForm();
    this.addDialogVisible.set(false);
  }

  onAddDialogVisibleChange(visible: boolean): void {
    this.addDialogVisible.set(visible);
    if (!visible) {
      this.resetAddDialogForm();
    }
  }

  private resetAddDialogForm(): void {
    this.addForm.reset();
    this.addFormError.set(null);
    this.addSaving.set(false);
  }

  submitAddCategory(): void {
    this.addFormError.set(null);
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }

    const { name, description } = this.addForm.getRawValue();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    this.addSaving.set(true);
    this.categoryService
      .createCategory({
        name: trimmedName,
        ...(trimmedDescription.length > 0 ? { description: trimmedDescription } : {})
      })
      .pipe(
        finalize(() => {
          this.addSaving.set(false);
        })
      )
      .subscribe({
        next: (created) => {
          this.categories.update((list) => [...list, created]);
          this.closeAddDialog();
        },
        error: (err: unknown) => {
          this.addFormError.set(this.extractHttpErrorMessage(err, 'Failed to create category'));
        }
      });
  }

  closeEditDialog(): void {
    this.resetEditDialogForm();
    this.editDialogVisible.set(false);
  }

  onEditDialogVisibleChange(visible: boolean): void {
    this.editDialogVisible.set(visible);
    if (!visible) {
      this.resetEditDialogForm();
    }
  }

  private resetEditDialogForm(): void {
    this.editForm.reset();
    this.editFormError.set(null);
    this.editSaving.set(false);
    this.editingCategoryId.set(null);
  }

  submitUpdateCategory(): void {
    this.editFormError.set(null);
    const id = this.editingCategoryId();
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    if (id === null) {
      return;
    }

    const { name, description } = this.editForm.getRawValue();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    this.editSaving.set(true);
    this.categoryService
      .updateCategory(id, {
        name: trimmedName,
        ...(trimmedDescription.length > 0 ? { description: trimmedDescription } : {})
      })
      .pipe(
        finalize(() => {
          this.editSaving.set(false);
        })
      )
      .subscribe({
        next: (updated) => {
          this.categories.update((list) => list.map((c) => (c.id === id ? updated : c)));
          this.closeEditDialog();
        },
        error: (err: unknown) => {
          this.editFormError.set(this.extractHttpErrorMessage(err, 'Failed to update category'));
        }
      });
  }

  onEdit(category: Category): void {
    this.editFormError.set(null);
    this.deleteError.set(null);
    this.editingCategoryId.set(category.id);
    this.editForm.setValue({
      name: category.name,
      description: category.description ?? ''
    });
    this.editDialogVisible.set(true);
  }

  onDelete(category: Category): void {
    this.deleteError.set(null);
    this.confirmationService.confirm({
      header: 'Delete category',
      message: `Permanently delete "${category.name}"? This cannot be undone.`,
      rejectLabel: 'Cancel',
      acceptLabel: 'Delete',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary' },
      accept: (): void => {
        const id = category.id;
        this.categoryService.deleteCategory(id).subscribe({
          next: (): void => {
            if (this.editingCategoryId() === id) {
              this.closeEditDialog();
            }
            this.categories.update((list) => list.filter((c) => c.id !== id));
          },
          error: (err: unknown): void => {
            this.deleteError.set(this.extractHttpErrorMessage(err, 'Failed to delete category'));
          }
        });
      }
    });
  }

  getEditIconPath(): string {
    // eslint-disable-next-line max-len
    return 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z';
  }

  getDeleteIconPath(): string {
    // eslint-disable-next-line max-len
    return 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16';
  }

  private extractHttpErrorMessage(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error;
      if (
        typeof body === 'object' &&
        body !== null &&
        'message' in body &&
        typeof (body as { message: unknown }).message === 'string'
      ) {
        return (body as { message: string }).message;
      }
      return err.message || fallback;
    }
    return fallback;
  }
}
