import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'search-fir-case-cctns'
  },
  {
    path: 'search-fir-case-cctns',
    loadComponent: () =>
      import('../views/utility/search-fir-case-cctns/search-fir-case-cctns.component')
        .then(m => m.SearchFirCaseCctnsComponent)
  },
  {
    path: 'search-fir-case-cctns/details',
    loadComponent: () =>
      import('../views/utility/search-fir-case-cctns/cctns-fir-case-details/cctns-fir-case-details.component')
        .then(m => m.CctnsFirCaseDetailsComponent)
  },
  {
    path: 'search-cnr-case-ecourt',
    loadComponent: () =>
      import('../views/utility/search-cnr-case-ecourt/search-cnr-case-ecourt.component')
        .then(m => m.SearchCnrCaseECourtComponent)
  },
  {
    path: 'search-cnr-case-ecourt/details',
    loadComponent: () =>
      import('../views/utility/search-cnr-case-ecourt/cnr-case-ecourt-details/cnr-case-ecourt-details.component')
        .then(m => m.CnrCaseECourtDetailsComponent)
  },
  {
    path: 'user-activity-log',
    loadComponent: () =>
      import('../views/utility/user-activity-log/user-activity-log.component')
        .then(m => m.UserActivityLogComponent)
  },
  {
    path: 'daily-task-status',
    loadComponent: () =>
      import('../views/utility/daily-task-status/daily-task-status.component')
        .then(m => m.DailyTaskStatusComponent)
  },
  {
    path: 'prosecution-returns',
    redirectTo: 'legacy-data',
    pathMatch: 'full'
  },
  {
    path: 'legacy-data',
    loadComponent: () =>
      import('../views/utility/prosecution-returns/prosecution-returns.component')
        .then(m => m.ProsecutionReturnsComponent)
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UtilityRoutingModule { }
