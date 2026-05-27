
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CashDisIdentificationComponent } from '../cash-dis-identification/cash-dis-identification.component';
import { CashDisChargesSheetComponent } from '../cash-dis-charges-sheet/cash-dis-charges-sheet.component';
import { CashDisPartiesComponent } from '../cash-dis-parties/cash-dis-parties.component';
import { CashDisReviewSubmitComponent } from '../cash-dis-review-submit/cash-dis-review-submit.component';
import { CaseDisFileComponent } from '../case-dis-file/case-dis-file.component';

@Component({
  selector: 'app-cash-dis-stepper',
  standalone: true,
  imports: [
    CommonModule,
    CashDisIdentificationComponent,
    CashDisChargesSheetComponent,
    CashDisPartiesComponent,
    CaseDisFileComponent,
    CashDisReviewSubmitComponent
  ],
  templateUrl: './cash-dis-stepper.component.html',
  styleUrl: './cash-dis-stepper.component.css'
})
export class CashDisStepperComponent implements OnInit {

  // ===================== STATE =====================
  currentForm: number = 1;
  caseId:      number = 0;
  caseData:    any    = null;
  prevRoute:   string = '';

  formsName: string[] = [
    'Case Identification',
    'FIR & Charge Sheet',
    'Parties',
    'Case File',
    'Disposed Case'
  ];

  // ===================== VIEW CHILDREN =====================
  @ViewChild(CashDisIdentificationComponent) caseIdentification!: CashDisIdentificationComponent;
  @ViewChild(CashDisChargesSheetComponent)   firChargeSheet!: CashDisChargesSheetComponent;
  @ViewChild(CashDisPartiesComponent)        caseParties!: CashDisPartiesComponent;
  @ViewChild(CaseDisFileComponent)           caseFile!: CaseDisFileComponent;
  @ViewChild(CashDisReviewSubmitComponent)   reviewSubmit!: CashDisReviewSubmitComponent;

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
      this.router.navigate(['/case/cash-disposal']);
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
    if (this.currentForm === this.formsName.length) {
      this.reviewSubmit?.submitCaseForm();
    } else {
      this.currentForm += 1;
    }
  }
}
