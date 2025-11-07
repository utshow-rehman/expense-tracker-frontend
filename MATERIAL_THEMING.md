# Angular Material Theming Guide

## Overview
This document describes the Angular Material theming implementation for the Expense Tracker application, which is designed to work seamlessly with Tailwind CSS.

## Theme Configuration

### Color Palette
The application uses a custom color palette that matches Tailwind's indigo color scheme:

- **Primary Color**: Indigo (Tailwind indigo-500: #6366f1)
- **Tertiary Color**: Slate (for secondary UI elements)
- **Theme Type**: Light

### Custom Palette Definition
Located in `src/styles.scss`, the custom palettes are defined using Material 3's tonal palette system (0-100 scale):

```scss
$custom-primary-palette: (
  0: #000000,    // Black
  10-40: Indigo shades (darker to medium)
  40: #6366f1,   // Main primary color
  50-100: Lighter indigo shades to white
);
```

## Component Styling

### Material Table
- **Background**: White with subtle borders
- **Header Row**: Light gray background (#f8fafc)
- **Header Cells**: Slate-600 color, semibold, uppercase
- **Data Rows**: Hover effect with light gray background
- **Border Radius**: 8px for modern look

### Material Paginator
- **Background**: White
- **Border**: Top border in slate-200
- **Controls**: Themed with primary color

### Material Buttons
- **Primary Buttons**: Indigo-500 background
- **Hover State**: Indigo-600 (darker on hover)
- **Text Color**: White

### Material Cards
- **Shadow**: Subtle Tailwind-style shadow
- **Border Radius**: 0.5rem (8px)
- **Background**: White

### Material Form Fields
- **Focus State**: Custom overlay removed for cleaner look
- **Border Color**: Matches primary theme

### Elevation Classes
Custom elevation classes to match Tailwind's shadow system:
- `mat-elevation-z8`: Medium shadow (for tables)
- `mat-elevation-z4`: Light shadow (for cards)

## Integration with Tailwind

### Using Tailwind with Material Components
The theming is designed to work seamlessly with Tailwind CSS:

1. **Color Consistency**: Material colors match Tailwind's indigo palette
2. **Shadow System**: Material elevations use Tailwind-style shadows
3. **Spacing**: Compatible with Tailwind's spacing scale
4. **Border Radius**: Consistent with Tailwind's rounding utilities

### Forcing Tailwind Styles
When Material styles need to be overridden, use the `!` prefix:

```html
<section class="!bg-white">  <!-- Forces white background -->
  <table mat-table>...</table>
</section>
```

## Usage Examples

### Themed Table with Paginator
```html
<section class="!bg-white p-10">
  <table class="mat-elevation-z8 !bg-white" mat-table [dataSource]="dataSource()">
    <ng-container matColumnDef="name">
      <th *matHeaderCellDef mat-header-cell>Name</th>
      <td *matCellDef="let item" mat-cell>{{ item.name }}</td>
    </ng-container>
    <tr *matHeaderRowDef="columns" mat-header-row></tr>
    <tr *matRowDef="let row; columns: columns" mat-row></tr>
  </table>
  <mat-paginator [pageSizeOptions]="[5, 10, 20]" />
</section>
```

### Themed Button
```html
<button mat-raised-button color="primary">
  Save Changes
</button>
```

### Themed Card
```html
<mat-card class="p-6">
  <mat-card-content>
    Content goes here
  </mat-card-content>
</mat-card>
```

## Component TypeScript Setup

### Connecting Paginator to Table
```typescript
export class ComponentName implements AfterViewInit {
  readonly dataSource = signal(new MatTableDataSource<Type>(data));
  readonly paginator = viewChild.required(MatPaginator);

  ngAfterViewInit(): void {
    this.dataSource().paginator = this.paginator();
  }
}
```

## Customization

### Changing Primary Color
To change the primary color, modify the `$custom-primary-palette` in `src/styles.scss`:

```scss
$custom-primary-palette: (
  // Your custom color values here
  40: #your-main-color,  // Main color
  // Other tonal values...
);
```

### Adding Dark Mode
To add dark mode support, create a separate theme configuration:

```scss
@media (prefers-color-scheme: dark) {
  html {
    @include mat.theme((
      color: (
        primary: $custom-primary-palette,
        tertiary: $custom-tertiary-palette,
        theme-type: dark,  // Change to dark
      ),
      typography: Roboto,
      density: 0,
    ));
  }
}
```

## Best Practices

1. **Consistency**: Always use the defined theme colors instead of hardcoded values
2. **Accessibility**: Ensure sufficient contrast ratios for text and interactive elements
3. **Responsive**: Combine Material components with Tailwind responsive utilities
4. **Performance**: Use `@layer` directive to organize styles efficiently
5. **Maintenance**: Keep custom styles in the components layer for easier updates

## Material Components Used

- MatTableModule - Data tables
- MatPaginatorModule - Pagination
- MatButtonModule - Buttons (planned)
- MatCardModule - Cards (planned)
- MatFormFieldModule - Form inputs (planned)
- MatInputModule - Text inputs (planned)

## Resources

- [Angular Material Documentation](https://material.angular.dev)
- [Material 3 Design System](https://m3.material.io)
- [Tailwind CSS Documentation](https://tailwindcss.com)

