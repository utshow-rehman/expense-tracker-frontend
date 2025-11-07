import {CategoryList} from './category-list/category-list';

export const categoriesRoutes = [
  {
  path: '',
  children: [
    {
      path: 'list',
      loadComponent: () : Promise<typeof CategoryList> =>
        import('./category-list/category-list').then(m => m.CategoryList),
    }
    ]
  }
];
