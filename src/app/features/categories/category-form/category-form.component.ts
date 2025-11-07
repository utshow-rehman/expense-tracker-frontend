import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CategoryService, CreateCategoryRequest } from '../category.service';
import {ApiService} from '../../../shared/services/api';

@Component({
  selector: 'app-category-form',
  imports: [
    MatDialogModule,
    MatButtonModule,
    ReactiveFormsModule
  ],
  templateUrl: './category-form.component.html',
  styleUrl: './category-form.component.scss',
  providers: [ApiService, CategoryService],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CategoryFormComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CategoryFormComponent>);
  private categoryService = inject(CategoryService);

  readonly categoryForm: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    description: ['']
  });

  get nameControl(): AbstractControl | null {
    return this.categoryForm.get('name');
  }

  get descriptionControl(): AbstractControl | null {
    return this.categoryForm.get('description');
  }

  onSubmit(): void {
    if (this.categoryForm.valid) {
      const formValue = this.categoryForm.value as CreateCategoryRequest;
      this.categoryService.createCategory(formValue).subscribe({
        next: () => {
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error creating category:', error);
        }
      });
    } else {
      this.categoryForm.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}

