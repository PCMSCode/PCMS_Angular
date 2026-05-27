import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApiService } from '../../shared/services/api.service';
import { UrlService } from '../../shared/services/url.service';
import { NotificationService } from '../../shared/services/notification.service';
import { DropdownListInterface } from '../../shared/model/shared.model';
import { createYearList } from '../../shared/utils/utils';
import constants from '../../shared/utils/constants';

type TileKey = 'pr1' | 'prav2' | 'prav3' | 'prav3k';

@Component({
  selector: 'app-prosecution-returns',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './prosecution-returns.component.html',
  styleUrl: './prosecution-returns.component.css',
  animations: [
    trigger('slideInOut', [
      state('in', style({ height: '*', opacity: 1 })),
      state('out', style({ height: '0px', opacity: 0 })),
      transition('in => out', [animate('200ms ease-in-out')]),
      transition('out => in', [animate('200ms ease-in')])
    ])
  ]
})
export class ProsecutionReturnsComponent implements OnInit {
  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);

  // ===================== FILTER TOGGLE =====================
  isFormCollapsed = true;
  buttonText = 'Show Filter';

  get animationState() {
    return this.isFormCollapsed ? 'out' : 'in';
  }

  toggleForm(): void {
    this.isFormCollapsed = !this.isFormCollapsed;
    this.buttonText = this.isFormCollapsed ? 'Show Filter' : 'Hide Filter';
  }

  // ===================== FILTER DROPDOWNS =====================
  yearDropdown: DropdownListInterface[] = [];
  monthDropdown: DropdownListInterface[] = [
    { value: '1', text: 'January' },
    { value: '2', text: 'February' },
    { value: '3', text: 'March' },
    { value: '4', text: 'April' },
    { value: '5', text: 'May' },
    { value: '6', text: 'June' },
    { value: '7', text: 'July' },
    { value: '8', text: 'August' },
    { value: '9', text: 'September' },
    { value: '10', text: 'October' },
    { value: '11', text: 'November' },
    { value: '12', text: 'December' },
  ];
  divisionDropdown: DropdownListInterface[] = [];
  districtDropdown: DropdownListInterface[] = [];
  officeDropdown: DropdownListInterface[] = [];
  courtDropdown: DropdownListInterface[] = [];

  filterForm: FormGroup = new FormGroup({
    year: new FormControl(null),
    division: new FormControl(null),
    district: new FormControl(null),
    month: new FormControl(null),
    office: new FormControl(null),
    court: new FormControl(null),
  });

  // ===================== TILES =====================
  selectedTile: TileKey | null = null;

  // ===================== PR1 FORM DROPDOWNS =====================
  classificationDropdown: DropdownListInterface[] = [];
  decisionTypeDropdown: DropdownListInterface[] = [];
  decisionReasonDropdown: DropdownListInterface[] = [];

  // ===================== PR1 FORM =====================
  pr1Form: FormGroup = new FormGroup({
    classification: new FormControl(null, [Validators.required]),
    previousPending: new FormControl('', [Validators.pattern(/^\d*$/)]),
    newCases: new FormControl('', [Validators.pattern(/^\d*$/)]),
    transferFrom: new FormControl('', [Validators.pattern(/^\d*$/)]),
    privateComplaint: new FormControl('', [Validators.pattern(/^\d*$/)]),
    govtComplaint: new FormControl('', [Validators.pattern(/^\d*$/)]),

    finalReportFiled: new FormControl('', [Validators.pattern(/^\d*$/)]),
    accepted: new FormControl('', [Validators.pattern(/^\d*$/)]),

    otherMode: new FormControl('', [Validators.pattern(/^\d*$/)]),
    transferredOut: new FormControl('', [Validators.pattern(/^\d*$/)]),

    uptoOneYear: new FormControl('', [Validators.pattern(/^\d*$/)]),
    oneToTwoYear: new FormControl('', [Validators.pattern(/^\d*$/)]),
    twoToThreeYear: new FormControl('', [Validators.pattern(/^\d*$/)]),
    moreThanThreeYear: new FormControl('', [Validators.pattern(/^\d*$/)]),
    pendingMonths: new FormControl('', [Validators.pattern(/^\d*$/)]),
    convictionPercent: new FormControl('', [Validators.pattern(/^\d*(\\.\\d{0,2})?$/)]),
    decisionPercent: new FormControl('', [Validators.pattern(/^\d*(\\.\\d{0,2})?$/)]),
  });

  disposedEntryForm: FormGroup = new FormGroup({
    decisionType: new FormControl(null, [Validators.required]),
    decisionReason: new FormControl(null, [Validators.required]),
    mos: new FormControl('', [Validators.pattern(/^\d*$/)]),
    saza: new FormControl('', [Validators.pattern(/^\d*$/)]),
    probation: new FormControl('', [Validators.pattern(/^\d*$/)]),
  });

  disposedRows = new FormArray<FormGroup>([]);
  editingIndex: number | null = null;

  ngOnInit(): void {
    this.yearDropdown = createYearList(1950);
    this.getDivisions();
    this.getClassificationDropdown();
    this.getDecisionTypes();
    this.isFormCollapsed = true;
    this.buttonText = 'Show Filter';
  }

  // ===================== FILTER DEPENDENCIES =====================
  onDivisionChange(): void {
    this.filterForm.controls['district'].reset();
    this.filterForm.controls['office'].reset();
    this.filterForm.controls['court'].reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];

    const divisionId = Number(this.filterForm.value.division ?? 0) || 0;
    if (!divisionId) return;

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next: (res: any) => { this.districtDropdown = res?.data || []; },
      error: () => { this.districtDropdown = []; }
    });
  }

  onDistrictChange(): void {
    this.filterForm.controls['office'].reset();
    this.filterForm.controls['court'].reset();
    this.officeDropdown = [];
    this.courtDropdown = [];

    const districtId = Number(this.filterForm.value.district ?? 0) || 0;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next: (res: any) => { this.officeDropdown = res?.data || []; },
      error: () => { this.officeDropdown = []; }
    });
  }

  onOfficeChange(): void {
    this.filterForm.controls['court'].reset();
    this.courtDropdown = [];

    const officeId = Number(this.filterForm.value.office ?? 0) || 0;
    if (!officeId) return;

    this.api.get(this.url.getCourtNamesByOfficeIdDropdown(), { OfficeId: officeId }).subscribe({
      next: (res: any) => { this.courtDropdown = res?.data || []; },
      error: () => { this.courtDropdown = []; }
    });
  }

  resetFilters(): void {
    this.filterForm.reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];
  }

  // ===================== TILE HANDLING =====================
  selectTile(tile: TileKey): void {
    this.selectedTile = tile;
    if (tile !== 'pr1') return;
  }

  // ===================== PR1 DATA =====================
  onDecisionTypeChange(): void {
    const decisionTypeId = this.disposedEntryForm.value.decisionType;
    this.disposedEntryForm.controls['decisionReason'].reset();
    this.decisionReasonDropdown = [];

    const id = Number(decisionTypeId ?? 0) || 0;
    if (!id) return;

    this.api.get(this.url.getReasonDropdown(id)).subscribe({
      next: (res: any) => { this.decisionReasonDropdown = res?.data || []; },
      error: () => { this.decisionReasonDropdown = []; }
    });
  }

  addDisposedRow(): void {
    if (!this.disposedEntryForm.valid) {
      this.disposedEntryForm.markAllAsTouched();
      return;
    }

    const v = this.disposedEntryForm.value;
    const row = new FormGroup({
      decisionType: new FormControl(v.decisionType),
      decisionTypeText: new FormControl(this.getDropdownText(this.decisionTypeDropdown, v.decisionType)),
      decisionReason: new FormControl(v.decisionReason),
      decisionReasonText: new FormControl(this.getDropdownText(this.decisionReasonDropdown, v.decisionReason)),
      mos: new FormControl(v.mos || ''),
      saza: new FormControl(v.saza || ''),
      probation: new FormControl(v.probation || ''),
    });

    if (this.editingIndex !== null) {
      this.disposedRows.setControl(this.editingIndex, row);
      this.editingIndex = null;
    } else {
      this.disposedRows.push(row);
    }

    this.disposedEntryForm.reset();
    this.decisionReasonDropdown = [];
  }

  editDisposedRow(index: number): void {
    const g = this.disposedRows.at(index) as FormGroup;
    if (!g) return;
    this.editingIndex = index;

    const decisionType = g.get('decisionType')?.value;
    const decisionReason = g.get('decisionReason')?.value;

    this.disposedEntryForm.patchValue({
      decisionType,
      decisionReason: null,
      mos: g.get('mos')?.value || '',
      saza: g.get('saza')?.value || '',
      probation: g.get('probation')?.value || '',
    });

    const id = Number(decisionType ?? 0) || 0;
    if (!id) return;

    this.api.get(this.url.getReasonDropdown(id)).subscribe({
      next: (res: any) => {
        this.decisionReasonDropdown = res?.data || [];
        this.disposedEntryForm.patchValue({ decisionReason }, { emitEvent: false });
      },
      error: () => { this.decisionReasonDropdown = []; }
    });
  }

  deleteDisposedRow(index: number): void {
    if (index < 0 || index >= this.disposedRows.length) return;
    this.disposedRows.removeAt(index);
    if (this.editingIndex === index) {
      this.editingIndex = null;
      this.disposedEntryForm.reset();
      this.decisionReasonDropdown = [];
    }
  }

  submitPr1(): void {
    if (!this.pr1Form.valid) {
      this.pr1Form.markAllAsTouched();
      this.notify.showNotification('info', constants.allFieldsReq);
      return;
    }

    const payload = {
      filters: this.filterForm.value,
      sectionOne: this.pr1Form.value,
      disposedDetails: this.disposedRows.getRawValue(),
    };

    console.log('PR1 DEMO PAYLOAD:', payload);
    this.notify.showNotification('success', 'Saved (Demo)');
  }

  clearPr1(): void {
    this.pr1Form.reset();
    this.disposedEntryForm.reset();
    while (this.disposedRows.length) this.disposedRows.removeAt(0);
    this.editingIndex = null;
    this.decisionReasonDropdown = [];
  }

  // ===================== API DROPDOWNS =====================
  private getDivisions(): void {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next: (res: any) => { this.divisionDropdown = res?.data || []; },
      error: () => { this.divisionDropdown = []; }
    });
  }

  private getClassificationDropdown(): void {
    this.api.get(this.url.getCrimeClassificationDropdown()).subscribe({
      next: (res: any) => { this.classificationDropdown = res?.data || []; },
      error: () => { this.classificationDropdown = []; }
    });
  }

  private getDecisionTypes(): void {
    this.api.get(this.url.getDecisionTypeDropDownlist()).subscribe({
      next: (res: any) => { this.decisionTypeDropdown = res?.data || []; },
      error: () => { this.decisionTypeDropdown = []; }
    });
  }

  private getDropdownText(list: any[], value: any): string {
    const v = `${value ?? ''}`;
    const item = (list || []).find((x: any) => `${x?.value}` === v);
    return item?.text || '';
  }
}
