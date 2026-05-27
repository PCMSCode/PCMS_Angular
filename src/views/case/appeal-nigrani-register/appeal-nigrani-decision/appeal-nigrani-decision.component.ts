import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePickerComponent } from '../../../shared/components/date-picker/date-picker.component';
import { ApiService } from '../../../shared/services/api.service';
import { UrlService } from '../../../shared/services/url.service';
import { NotificationService } from '../../../shared/services/notification.service';
import constants from '../../../shared/utils/constants';

@Component({
  selector: 'app-appeal-nigrani-decision',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePickerComponent],
  templateUrl: './appeal-nigrani-decision.component.html',
  styleUrl: './appeal-nigrani-decision.component.css'
})
export class AppealNigraniDecisionComponent implements OnInit, OnChanges {

  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);
  router = inject(Router);

  @Input() caseId: any;
  @Input() caseData: any = null;
  @Output() caseParty = new EventEmitter<any>();
  appealRegisterList: any[] = [];
  appealRegisterEditId = 0;
  isSaving = false;

  appealDecisionForm: FormGroup = new FormGroup({
    recommendationDate:  new FormControl(null, [Validators.required]),
    dispatchRegisterNo:  new FormControl('', [Validators.required]),
    filingGrounds:       new FormControl('', [Validators.required]),
    specificationsNotes: new FormControl('', [Validators.required]),
    decisionDate:        new FormControl(null, [Validators.required]),
    copyApplicationDate: new FormControl(null, [Validators.required]),
    copyReceiptDate:     new FormControl(null, [Validators.required]),
    appealExpiryDate:    new FormControl(null, [Validators.required]),
    recordReceiptDate:   new FormControl(null, [Validators.required]),
    lawDeptDispatchSNo:  new FormControl('', [Validators.required]),
    lawDeptDispatchDate: new FormControl(null, [Validators.required]),
    decisionRemarks:     new FormControl('', [Validators.required]),
  });

  ngOnInit(): void {
    this.getAppealRegisterList();
    if (this.caseData) {
      this.bindCaseData(this.caseData);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['caseId']?.currentValue) {
      this.getAppealRegisterList();
    }
    if (changes['caseData']?.currentValue) {
      this.bindCaseData(changes['caseData'].currentValue);
    }
  }

  private formatDate(value: any): string | null {
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return typeof value === 'string' ? value : null;
    }

    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private safeDate(value: any): any {
    if (!value) return null;
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? null : value;
    }

    if (typeof value === 'string') {
      const trimmedValue = value.trim();
      if (!trimmedValue) return null;

      const dateParts = trimmedValue.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      if (dateParts) {
        const [, day, month, year] = dateParts;
        return new Date(Number(year), Number(month) - 1, Number(day));
      }

      const isoDateParts = trimmedValue.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
      if (isoDateParts) {
        const [, year, month, day] = isoDateParts;
        return new Date(Number(year), Number(month) - 1, Number(day));
      }
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  private pickValue(source: any, ...keys: string[]): any {
    for (const key of keys) {
      const value = source?.[key];
      if (value !== undefined && value !== null && value !== '') {
        return value;
      }
    }
    return null;
  }

  private patchAppealDecisionForm(source: any): void {
    if (!source) return;
    this.appealDecisionForm.patchValue({
      recommendationDate: this.safeDate(this.pickValue(source, 'RecommendationDate', 'recommendationDate')),
      dispatchRegisterNo: this.pickValue(source, 'DispatchRegNo', 'DispatchRegisterNo', 'dispatchRegisterNo') ?? '',
      filingGrounds: this.pickValue(source, 'AppealFilingGrounds', 'FilingGrounds', 'GroundsForAppeal', 'filingGrounds') ?? '',
      specificationsNotes: this.pickValue(source, 'SpecificationNotes', 'Specifications', 'SpecificationsNotes', 'specificationsNotes') ?? '',
      decisionDate: this.safeDate(this.pickValue(source, 'DecisionDate', 'decisionDate')),
      copyApplicationDate: this.safeDate(this.pickValue(source, 'CopyApplicationDate', 'CertifiedCopyAppDate', 'copyApplicationDate')),
      copyReceiptDate: this.safeDate(this.pickValue(source, 'CopyReceiptDate', 'CertifiedCopyReceiveDate', 'copyReceiptDate')),
      appealExpiryDate: this.safeDate(this.pickValue(source, 'AppealExpiryDate', 'appealExpiryDate')),
      recordReceiptDate: this.safeDate(this.pickValue(source, 'APPRecordsReceiptDate', 'AppRecordsReceiptDate', 'RecordReceiptDate', 'recordReceiptDate')),
      lawDeptDispatchSNo: this.pickValue(source, 'LawDeptTransmittalRefNo', 'LawDeptDispatchSNo', 'lawDeptDispatchSNo') ?? '',
      lawDeptDispatchDate: this.safeDate(this.pickValue(source, 'LawDeptTransmittalRefDate', 'LawDeptTransmittalDate', 'LawDeptDispatchDate', 'lawDeptDispatchDate')),
      decisionRemarks: this.pickValue(source, 'Remarks', 'DecisionRemarks', 'decisionRemarks') ?? '',
    });
  }

  private bindCaseData(data: any): void {
    if (!data) return;
    this.patchAppealDecisionForm(data);
  }

  private getDierRegId(): number {
    return Number(this.caseData?.DierRegId ?? this.caseData?.DirRegId ?? this.caseId ?? 0);
  }

  buildAppealPayload(): any | null {
    if (!this.appealDecisionForm.valid) {
      this.appealDecisionForm.markAllAsTouched();
      this.notify.showNotification('info', constants.ALL_MANDATE);
      return null;
    }

    const formValue = this.appealDecisionForm.getRawValue();
    const lawDeptDispatchDate = this.formatDate(formValue.lawDeptDispatchDate);

    return {
      Id: this.appealRegisterEditId || 0,
      DierRegId: this.getDierRegId(),
      DierNo: this.caseData?.DierNo ?? '',
      FIRNo: this.caseData?.FIRNo ?? '',
      FIRYear: this.caseData?.FIRYear ?? null,
      FIRDt: this.formatDate(this.caseData?.FIRDt),
      RecommendationDate: this.formatDate(formValue.recommendationDate),
      DispatchRegNo: formValue.dispatchRegisterNo || '',
      AppealFilingGrounds: formValue.filingGrounds || '',
      SpecificationNotes: formValue.specificationsNotes || '',
      DecisionDate: this.formatDate(formValue.decisionDate),
      CopyApplicationDate: this.formatDate(formValue.copyApplicationDate),
      CopyReceiptDate: this.formatDate(formValue.copyReceiptDate),
      AppealExpiryDate: this.formatDate(formValue.appealExpiryDate),
      APPRecordsReceiptDate: this.formatDate(formValue.recordReceiptDate),
      LawDeptTransmittalRefNo: formValue.lawDeptDispatchSNo || '',
      LawDeptTransmittalRefDate: lawDeptDispatchDate,
      LawDeptTransmittalDate: lawDeptDispatchDate,
      Remarks: formValue.decisionRemarks || '',
    };
  }

  getAppealRegisterList(): void {
    const DierRegId = this.getDierRegId();
    if (!DierRegId) return;

    this.api.get(this.url.GetAppealRegisterList(), { DierRegId }).subscribe({
      next: (res: any) => {
        this.appealRegisterList = res?.status ? (res?.data ?? []) : [];
      },
      error: (err: Error) => {
        this.appealRegisterList = [];
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  editAppealRegister(row: any): void {
    if (!row) return;

    this.appealRegisterEditId = Number(row?.Id ?? 0);
    this.patchAppealDecisionForm(row);
  }

  deleteAppealRegister(row: any): void {
    const id = Number(row?.Id ?? 0);
    if (!id) {
      this.notify.showNotification('error', 'Appeal register id not found');
      return;
    }

    this.api.post(this.url.DeleteAppealRegister(id), {}).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('delete', res?.message || 'Appeal register deleted successfully');
          if (this.appealRegisterEditId === id) {
            this.appealRegisterEditId = 0;
            this.appealDecisionForm.reset();
          }
          this.getAppealRegisterList();
        } else {
          this.notify.showNotification('error', res?.message || constants.apiError);
        }
      },
      error: (err: Error) => {
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  saveAppealDecision(): void {
    const reqParams = this.buildAppealPayload();
    if (!reqParams) return;

    this.isSaving = true;
    this.api.post(this.url.AddEditAppealRegister(), reqParams).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        if (res?.status) {
          this.notify.showNotification('success', res?.message);
          this.appealRegisterEditId = 0;
          this.appealDecisionForm.reset();
          setTimeout(() => {
            this.router.navigate(['/case/appeal-nigrani']);
          }, 800);
        } else {
          this.notify.showNotification('error', res?.message);
        }
      },
      error: (err: Error) => {
        this.isSaving = false;
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }
}
