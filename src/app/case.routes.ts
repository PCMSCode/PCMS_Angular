import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

export const routes: Routes = [

  {
    path: 'case-list',
    loadComponent: () => import('../views/case/dier-register/case-list/case-list.component').then(m => m.CaseListComponent)
  },
  {
    path: 'case-registration',
    loadComponent: () => import('../views/case/dier-register/case-reg-stepper/case-reg-stepper.component').then(m => m.CaseRegStepperComponent)
  },
  {
    path: 'complaint-register',
    children: [

      {
        path: '',
        loadComponent: () =>
          import('../views/case/complain-register/complain-register.component')
            .then(m => m.ComplainRegisterComponent)
      },

      {
        path: 'complain-register-details',
        loadComponent: () =>
          import('../views/case/complain-register/complain-register-details/complain-register-details.component')
            .then(m => m.ComplainRegisterDetailsComponent)
      }

    ]
  },
  {
    path: 'cash-disposal-registration',
    loadComponent: () => import('../views/case/cash-disposal/cash-dis-stepper/cash-dis-stepper.component').then(m => m.CashDisStepperComponent)
  },
  {
    path: 'cash-disposal',
    pathMatch: 'full',
    loadComponent: () => import('../views/case/cash-disposal/cash-disposal.component').then(m => m.CashDisposalComponent)
  },
  {
    path: 'witness-entry-register',
    loadComponent: () => import('../views/case/witness-entry-register/witness-entry-stepper/witness-entry-stepper.component').then(m => m.WitnessEntryStepperComponent)
  },
  {
    path: 'witness-entry',
    pathMatch: 'full',
    loadComponent: () => import('../views/case/witness-entry-register/witness-entry-register.component').then(m => m.WitnessEntryRegisterComponent)
  },
  {
    path: 'appeal-nigrani-register',
    loadComponent: () => import('../views/case/appeal-nigrani-register/appeal-nigrani-stepper/appeal-nigrani-stepper.component').then(m => m.AppealNigraniStepperComponent)
  },
  {
    path: 'appeal-nigrani',
    pathMatch: 'full',
    loadComponent: () => import('../views/case/appeal-nigrani-register/appeal-nigrani-register.component').then(m => m.AppealNigraniRegisterComponent)
  },
   {
    path: 'uc-performance-evaluation-register',
    loadComponent: () => import('../views/case/uc-performance-evaluation-register/uc-perfmnc-evlton-stepper/uc-perfmnc-evlton-stepper.component').then(m => m.UcPerfmncEvltonStepperComponent)
  },
  {
    path: 'uc-performance-evaluation',
    pathMatch: 'full',
    loadComponent: () => import('../views/case/uc-performance-evaluation-register/uc-performance-evaluation-register.component').then(m => m.UcPerformanceEvaluationRegisterComponent)
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CaseRoutingModule { }
