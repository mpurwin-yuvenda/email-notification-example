import { Routes } from '@angular/router';
import { BaseLayoutComponent } from './layout/base-layout/base-layout.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'de/dashboard',
  },
  {
    path: ':lang',
    component: BaseLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'account/customisation-center',
        loadComponent: () =>
          import('./pages/customisation-center/customisation-center-page.component').then(
            (m) => m.CustomisationCenterPageComponent,
          ),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./pages/wireframe-placeholder/wireframe-placeholder-page.component').then(
            (m) => m.WireframePlaceholderPageComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'de/dashboard',
  },
];
