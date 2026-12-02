import { Routes } from '@angular/router';
import { ownerGuard } from './auth/owner.guard';
import { Landing } from './landing/landing';

export const routes: Routes = [
  { path: '', component: Landing, title: 'Rodrigo Holme' },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
    title: 'Login · Rodrigo Holme',
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./stats/dashboard/dashboard').then((m) => m.Dashboard),
    canActivate: [ownerGuard],
    title: 'Dashboard · Rodrigo Holme',
  },
  { path: '**', redirectTo: '' },
];
