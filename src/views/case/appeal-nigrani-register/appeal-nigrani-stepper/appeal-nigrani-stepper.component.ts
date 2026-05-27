import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppealNigraniIdentificationComponent } from '../appeal-nigrani-identification/appeal-nigrani-identification.component';
import { AppealNigraniChargesSheetComponent } from '../appeal-nigrani-charges-sheet/appeal-nigrani-charges-sheet.component';
import { AppealNigraniDecisionComponent } from '../appeal-nigrani-decision/appeal-nigrani-decision.component';

@Component({
  selector: 'app-appeal-nigrani-stepper',
  standalone: true,
  imports: [
    CommonModule,    
    AppealNigraniIdentificationComponent,
    AppealNigraniChargesSheetComponent,
    AppealNigraniDecisionComponent  
  ],
 templateUrl: './appeal-nigrani-stepper.component.html',
  styleUrl: './appeal-nigrani-stepper.component.css'
})


export class AppealNigraniStepperComponent implements OnInit {

  // ===================== STATE =====================
  currentForm: number = 1;
  caseId:      number = 0;
  caseData:    any    = null;
  prevRoute:   string = '';

  formsName: string[] = [
    'Case Identification',
    'FIR & Charge Sheet',
    'Appeal Decision'
  ];

  // ===================== VIEW CHILDREN =====================
  @ViewChild(AppealNigraniIdentificationComponent) caseIdentification!: AppealNigraniIdentificationComponent;
  @ViewChild(AppealNigraniChargesSheetComponent) firChargeSheet!: AppealNigraniChargesSheetComponent;
  @ViewChild(AppealNigraniDecisionComponent) caseParties!: AppealNigraniDecisionComponent;

  constructor(private router: Router) {
    const state    = this.router.getCurrentNavigation()?.extras?.state ?? history.state ?? {};
    this.caseData  = state?.caseData ?? null;
    this.prevRoute = state?.prevRoute ?? '';
    this.caseId    = this.caseData?.DirRegId ?? 0;
  }

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    if (this.caseData) {
      this.currentForm = 1; 
    } else {
      this.router.navigate(['/case/appeal-nigrani']);
    }
  }

  // ===================== NAVIGATION =====================
  saveAndNext(caseId?: any): void {
    if (caseId && !this.caseId) {
      this.caseId = caseId;
    }
    if (this.currentForm < this.formsName.length) {
      this.currentForm += 1;
    }
  }

  formPrev(): void {
    if (this.currentForm > 1) {
      this.currentForm -= 1;
    }
  }

  formNext(): void {
    switch (this.currentForm) {
      case 1:
        if (this.caseIdentification?.isReadonly) {
          this.saveAndNext(this.caseId);
        } else {
          this.caseIdentification?.regCaseIdentification();
        }
        break;
      case 2:
        if (this.firChargeSheet?.isReadonly) {
          this.saveAndNext(this.caseId);
        } else {
          this.firChargeSheet?.addEditChargeSheet();
        }
        break;
      case 3:
        this.caseParties?.saveAppealDecision();
        break;
    }
  }
}
