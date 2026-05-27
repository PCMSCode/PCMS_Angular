import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { WitnessEntryIdentificationComponent } from '../witness-entry-identification/witness-entry-identification.component';
import { WitnessEntryChargesSheetComponent } from '../witness-entry-charges-sheet/witness-entry-charges-sheet.component';
import { WitnessEntryPartiesComponent } from '../witness-entry-parties/witness-entry-parties.component';

@Component({
  selector: 'app-witness-entry-stepper',
  standalone: true,
  imports: [
    CommonModule,    
    WitnessEntryIdentificationComponent,
    WitnessEntryChargesSheetComponent,
    WitnessEntryPartiesComponent  
  ],
 templateUrl: './witness-entry-stepper.component.html',
  styleUrl: './witness-entry-stepper.component.css'
})


export class WitnessEntryStepperComponent implements OnInit {

  // ===================== STATE =====================
  currentForm: number = 1;
  caseId:      number = 0;
  caseData:    any    = null;
  prevRoute:   string = '';

  formsName: string[] = [
    'Case Identification',
    'FIR & Charge Sheet',
    'Parties'
  ];

  // ===================== VIEW CHILDREN =====================
  @ViewChild(WitnessEntryIdentificationComponent) caseIdentification!: WitnessEntryIdentificationComponent;
  @ViewChild(WitnessEntryChargesSheetComponent)   firChargeSheet!: WitnessEntryChargesSheetComponent;
  @ViewChild(WitnessEntryPartiesComponent)        caseParties!: WitnessEntryPartiesComponent;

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
      this.router.navigate(['/case/witness-entry']);
    }
  }

  // ===================== NAVIGATION =====================
  saveAndNext(caseId?: any): void {
    if (caseId && !this.caseId) {
      this.caseId = caseId;
    }
    if (this.currentForm >= 1 && this.currentForm < this.formsName.length) {
      this.currentForm += 1;
    }
  }

  formPrev(): void {
    if (this.currentForm > 1 && this.currentForm <= this.formsName.length) {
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
        this.caseParties?.submitCaseForm();
        break;
    }
  }
}
