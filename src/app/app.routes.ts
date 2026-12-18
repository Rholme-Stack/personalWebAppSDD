import { Routes } from '@angular/router';
import { ownerGuard } from './auth/owner.guard';
import { Landing } from './landing/landing';

/** The title Google shows. The same text as in index.html, which the router would otherwise replace. */
const HOME_TITLE = 'Rodrigo Holme Lopes · Desarrollador full stack';

export const routes: Routes = [
  { path: '', component: Landing, title: HOME_TITLE },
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
