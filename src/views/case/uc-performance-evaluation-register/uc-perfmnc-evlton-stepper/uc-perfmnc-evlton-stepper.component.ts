import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { UcPerfmncEvltonIdentificationComponent } from '../uc-perfmnc-evlton-identification/uc-perfmnc-evlton-identification.component';
import { UcPerfmncEvltonChargesSheetComponent } from '../uc-perfmnc-evlton-charges-sheet/uc-perfmnc-evlton-charges-sheet.component';
import { UcPerfmncPartiesComponent } from '../uc-perfmnc-parties/uc-perfmnc-parties.component';
import { UcPerfmncEvltonFileComponent } from '../uc-perfmnc-evlton-file/uc-perfmnc-evlton-file.component';
import { UcPerfmncEvltonReviewSubmitComponent } from '../uc-perfmnc-evlton-review-submit/uc-perfmnc-evlton-review-submit.component';
import { UcPerfmncEvltonDisposalComponent } from '../uc-perfmnc-evlton-disposal/uc-perfmnc-evlton-disposal.component';


@Component({
  selector: 'app-uc-perfmnc-evlton-stepper',
  standalone: true,
  imports: [
    CommonModule,
    UcPerfmncEvltonIdentificationComponent,
    UcPerfmncEvltonChargesSheetComponent,
    UcPerfmncPartiesComponent,
    UcPerfmncEvltonFileComponent,
    UcPerfmncEvltonDisposalComponent,
    UcPerfmncEvltonReviewSubmitComponent
  ],
    templateUrl: './uc-perfmnc-evlton-stepper.component.html',
  styleUrl: './uc-perfmnc-evlton-stepper.component.css'
})
export class UcPerfmncEvltonStepperComponent implements OnInit {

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
    'Case Disposel',
    'Performance Submit'
  ];

  // ===================== VIEW CHILDREN =====================
  @ViewChild(UcPerfmncEvltonIdentificationComponent) caseIdentification!: UcPerfmncEvltonIdentificationComponent;
  @ViewChild(UcPerfmncEvltonChargesSheetComponent)   firChargeSheet!: UcPerfmncEvltonChargesSheetComponent;
  @ViewChild(UcPerfmncPartiesComponent)        caseParties!: UcPerfmncPartiesComponent;
  @ViewChild(UcPerfmncEvltonFileComponent)           caseFile!: UcPerfmncEvltonFileComponent;
  @ViewChild(UcPerfmncEvltonDisposalComponent)  caseDisposed!: UcPerfmncEvltonDisposalComponent;
  @ViewChild(UcPerfmncEvltonReviewSubmitComponent)   reviewSubmit!: UcPerfmncEvltonReviewSubmitComponent;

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
      this.router.navigate(['/case/uc-performance-evaluation']);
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

  onFinalSubmit(): void {
    setTimeout(() => {
      this.router.navigate(['/case/uc-performance-evaluation']);
    }, 800);
  }
}
