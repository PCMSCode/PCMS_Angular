import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { CommonModule }                      from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router }                            from '@angular/router';
import { NgSelectModule }                    from '@ng-select/ng-select';
import { MatDialog }                         from '@angular/material/dialog';
import { ApiService }                        from '../../../shared/services/api.service';
import { UrlService }                        from '../../../shared/services/url.service';
import { NotificationService }               from '../../../shared/services/notification.service';
import { DatePickerComponent }               from '../../../shared/components/date-picker/date-picker.component';
import { ConfirmationPopUpComponent }        from '../../../shared/components/confirmation-pop-up/confirmation-pop-up.component';
import { DropdownListInterface }             from '../../../shared/model/shared.model';
import constants                             from '../../../shared/utils/constants';

// ─── file type enum (same pattern as ComplainRegisterComponent) ────────────
enum FileType {
  judgementCopyDoc = 1,
}

// ─── upload file shape ─────────────────────────────────────────────────────
interface UploadFile {
  file: File;
  error?: string;
  name?: string;
}

// ─── sentence row shape ────────────────────────────────────────────────────
interface SentenceRow {
  sentenceId:   number;
  section:      string;
  sentenceType: string;
  period:       string;
  fine:         string;
  remarks:      string;
}

@Component({
  selector:     'app-cash-dis-review-submit',
  standalone:   true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgSelectModule,
    DatePickerComponent,
  ],
  templateUrl: './cash-dis-review-submit.component.html',
  styleUrl:    './cash-dis-review-submit.component.css'
})
export class CashDisReviewSubmitComponent implements OnInit {

  // ===================== SERVICES =====================
  api    = inject(ApiService);
  url    = inject(UrlService);
  notify = inject(NotificationService);
  router = inject(Router);
  dialog = inject(MatDialog);

  // ===================== INPUTS / OUTPUTS =====================
  @Input()  caseId: any;
  @Input()  caseData: any = null;
  @Output() caseSubmitted = new EventEmitter<void>();

  // ===================== FILE UPLOAD (same pattern as ComplainRegisterComponent) =====================
  fileType   = FileType;
  files:         Partial<Record<FileType, UploadFile>> = {};
  previewUrlMap: Partial<Record<FileType, string>>     = {};

  // ===================== DYNAMIC DROPDOWN DATA =====================
  decisionTypeDropdown:   DropdownListInterface[] = [];
  decisionReasonDropdown: DropdownListInterface[] = [];

  // ===================== STATIC DROPDOWN DATA =====================
  yesNoDropdown: DropdownListInterface[] = [
    { value: 'yes', text: 'Yes' },
    { value: 'no',  text: 'No'  },
  ];

  groundsForAppealDropdown: DropdownListInterface[] = [
    { value: 'legal_error',    text: 'Legal Error'    },
    { value: 'evidence_issue', text: 'Evidence Issue' },
    { value: 'other',          text: 'Other'          },
  ];

  // ===================== SENTENCE LIST =====================
  sentenceList:         SentenceRow[] = [];
  isEditingSentence:    boolean       = false;
  editingSentenceIndex: number        = -1;
  isSentenceLoading:    boolean       = false;

  sentenceTemp: SentenceRow = this.emptySentence();
  disposalCaseData: any     = null;
  accusedListData:  any[]   = [];

  // ===================== MAIN FORM =====================
  caseSubmitForm: FormGroup = new FormGroup({
    decisionType:         new FormControl(null, Validators.required),
    decisionReason:       new FormControl(null, Validators.required),

    probationGranted: new FormControl(null, Validators.required),
    probationPeriod:  new FormControl(null),
    fineOrdered:      new FormControl(null),
    fineAmount:       new FormControl(null),
    underSection:     new FormControl(null),

    briefSummary:         new FormControl(null),
    convictedSections:    new FormControl(null),

    isConsteCase:         new FormControl(null, Validators.required),
    rulingCount:          new FormControl(null),
    kishanBhaiProceeding: new FormControl(null),

    dispatchRegNo:        new FormControl(null),
    dispatchDate:         new FormControl(null),
    appealProposed:       new FormControl(null, Validators.required),
    dateOfRecommendation: new FormControl(null),
    appealDispatchRegNo:  new FormControl(null),
    groundsForAppeal:     new FormControl(null),
    appealNotes:          new FormControl(null),

    linkedCnr:            new FormControl(null),
    transferredCaseNo:    new FormControl(null),
    linkedCaseRemarks:    new FormControl(null),

    certifiedCopyAppDate:     new FormControl(null),
    certifiedCopyReceiveDate: new FormControl(null),

    remarks: new FormControl('', Validators.required),
  });

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.disposalCaseData = this.caseData ?? history.state?.caseData ?? null;
    const today = new Date().toISOString().split('T')[0];
    this.caseSubmitForm.patchValue({
      dispatchDate:             today,
      dateOfRecommendation:     today,
      certifiedCopyAppDate:     today,
      certifiedCopyReceiveDate: today,
    });
    this.getDecisionTypeDropdown();
    this.getAccusedList();
  }


  // ===================== DROPDOWN API FUNCTIONS =====================

  getDecisionTypeDropdown(): void {
    this.api.get(this.url.getDecisionTypeDropDownlist()).subscribe({
      next: (res: any) => {
        this.decisionTypeDropdown = (res.data || []).map((item: any) => ({
          value: item.value,
          text:  item.text,
        }));
      },
      error: (err: Error) => { throw new Error(err?.message); }
    });
  }

  getDecisionReasonDropdown(decisionTypeId: any): void {
    this.decisionReasonDropdown = [];
    this.caseSubmitForm.get('decisionReason')!.reset(null);
    if (!decisionTypeId) return;
    this.api.get(this.url.getReasonDropdown(decisionTypeId)).subscribe({
      next: (res: any) => {
        this.decisionReasonDropdown = (res.data || []).map((item: any) => ({
          value: item.value,
          text:  item.text,
        }));
      },
      error: (err: Error) => { throw new Error(err?.message); }
    });
  }


  // ===================== HELPERS =====================

  private emptySentence(): SentenceRow {
    return { sentenceId: 0, section: '', sentenceType: '', period: '', fine: '', remarks: '' };
  }

  private getCaseValue(...keys: string[]): any {
    for (const key of keys) {
      const value = this.disposalCaseData?.[key];
      if (value !== undefined && value !== null && value !== '') {
        return value;
      }
    }
    return '';
  }

  private getAccusedNames(): string {
    if (this.accusedListData.length) {
      return this.accusedListData
        .map(item => item?.AccuseName || item?.accuseName || '')
        .filter(Boolean)
        .join(', ');
    }
    return this.getCaseValue('AccuseName');
  }

  private getAccusedAddresses(): string {
    if (this.accusedListData.length) {
      return this.accusedListData
        .map(item => item?.Address || item?.address || '')
        .filter(Boolean)
        .join(', ');
    }
    return this.getCaseValue('Address');
  }

  private getGroundsFilingAppealId(value: any): string {
    const normalized = String(value ?? '').trim().toLowerCase();
    const mapping: Record<string, string> = {
      legal_error:      '0',
      evidence_issue:   '1',
      other:            '2',
      'legal error':    '0',
      'evidence issue': '1',
    };

    if (normalized in mapping) return mapping[normalized];
    if (/^[0-2]$/.test(normalized)) return normalized;
    return '';
  }

  private appendFormValue(formData: FormData, key: string, value: any): void {
    formData.append(key, value != null ? String(value) : '');
  }

  getAccusedList(): void {
    if (!this.caseId) return;
    this.api.get(this.url.getCaseAccusedList(this.caseId)).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.accusedListData = res.data || [];
        }
      },
      error: (err: Error) => {
        console.error('GetAccusedList API error:', err);
      }
    });
  }

  onlyNumeric(event: KeyboardEvent): boolean {
    return /[0-9]/.test(event.key);
  }

  onBack(): void {
    this.router.navigate(['/case/complaint-register/complain-register-details']);
  }

  onClear(): void {
    const today = new Date().toISOString().split('T')[0];
    this.caseSubmitForm.reset();
    this.caseSubmitForm.patchValue({
      dispatchDate:             today,
      dateOfRecommendation:     today,
      certifiedCopyAppDate:     today,
      certifiedCopyReceiveDate: today,
    });
    this.decisionReasonDropdown = [];
    this.sentenceList           = [];
    this.sentenceTemp           = this.emptySentence();
    this.isEditingSentence      = false;
    this.editingSentenceIndex   = -1;
    // ── reset file upload (same as ComplainRegisterComponent onClear) ──
    this.files        = {};
    this.previewUrlMap = {};
  }


  // ===================== FILE UPLOAD (same pattern as ComplainRegisterComponent) =====================

  onFileChange(event: any, type: FileType): void {
    const file: File = event.target.files[0];
    if (!file) return;

    // revoke existing blob URL before replacing
    if (this.previewUrlMap[type]) {
      URL.revokeObjectURL(this.previewUrlMap[type]!);
      delete this.previewUrlMap[type];
    }

    if (!['application/pdf'].includes(file.type)) {
      this.files[type] = { file, error: 'Only PDF files are allowed' };
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.files[type] = { file, error: 'File size must be less than 5MB' };
      return;
    }

    this.files[type]         = { file };
    this.previewUrlMap[type] = URL.createObjectURL(file);
  }

  viewFile(type: FileType): void {
    const previewUrl = this.previewUrlMap[type];
    if (!previewUrl) return;
    if (previewUrl.startsWith('blob:')) {
      window.open(previewUrl, '_blank');
    } else {
      window.open(`${this.url.getFileUrl(previewUrl)}`, '_blank');
    }
  }

  deleteFile(type: FileType): void {
    if (this.previewUrlMap[type]) {
      URL.revokeObjectURL(this.previewUrlMap[type]!);
      delete this.previewUrlMap[type];
    }
    delete this.files[type];
  }

  confirmDeleteFile(type: FileType): void {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      panelClass: 'confirm-dialog-panel',
      data:       { msg: 'Are you sure you want to remove this file?' }
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) this.deleteFile(type);
    });
  }


  // ===================== SENTENCE LIST =====================

  addSentence(): void {
    const { section, sentenceType, period } = this.sentenceTemp;
    if (!section || !sentenceType || !period) {
      this.notify.showNotification('info', constants.allFieldsReq);
      return;
    }

    const payload = {
      sentenceId:      this.isEditingSentence
                         ? this.sentenceList[this.editingSentenceIndex].sentenceId
                         : 0,
      disposalGroupNo: this.caseId || 0,
      section:         this.sentenceTemp.section,
      sentenceType:    this.sentenceTemp.sentenceType,
      period:          this.sentenceTemp.period,
      fine:            this.sentenceTemp.fine    || '',
      remarks:         this.sentenceTemp.remarks || '',
    };

    this.isSentenceLoading = true;
    this.api.post(this.url.AddEditSentence(), payload).subscribe({
      next: (res: any) => {
        this.isSentenceLoading = false;

        if (!res?.status) {
          this.notify.showNotification('error', res?.message || 'Failed to save sentence');
          return;
        }

        const savedSentenceId: number = res.returnID ?? payload.sentenceId;
        const row: SentenceRow = { ...this.sentenceTemp, sentenceId: savedSentenceId };

        if (this.isEditingSentence && this.editingSentenceIndex !== -1) {
          this.sentenceList[this.editingSentenceIndex] = row;
          this.notify.showNotification('success', res.message || 'Sentence updated successfully');
        } else {
          this.sentenceList.push(row);
          this.notify.showNotification('success', res.message || 'Sentence added successfully');
        }

        this.sentenceTemp         = this.emptySentence();
        this.isEditingSentence    = false;
        this.editingSentenceIndex = -1;
      },
      error: (err: Error) => {
        this.isSentenceLoading = false;
        this.notify.showNotification('error', constants.apiError);
        console.error('AddEditSentence API error:', err);
      }
    });
  }

  editSentence(index: number): void {
    this.isEditingSentence    = true;
    this.editingSentenceIndex = index;
    this.sentenceTemp         = { ...this.sentenceList[index] };
  }

  cancelSentenceEdit(): void {
    this.sentenceTemp         = this.emptySentence();
    this.isEditingSentence    = false;
    this.editingSentenceIndex = -1;
  }

  confirmRemoveSentence(index: number): void {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      panelClass: 'confirm-dialog-panel',
      data:       { msg: constants.confirmDelete }
    });
    dialogRef.afterClosed().subscribe((confirmed: any) => {
      if (confirmed) this.deleteSentence(index);
    });
  }

  private deleteSentence(index: number): void {
    const sentenceId = this.sentenceList[index].sentenceId;

    this.api.post(this.url.DeleteSentence(sentenceId), {}).subscribe({
      next: (res: any) => {
        if (!res?.status) {
          this.notify.showNotification('error', res?.message || 'Failed to delete sentence');
          return;
        }
        this.sentenceList.splice(index, 1);
        this.notify.showNotification('delete', res.message || 'Sentence removed');
        if (this.editingSentenceIndex === index)    { this.cancelSentenceEdit(); }
        else if (this.editingSentenceIndex > index) { this.editingSentenceIndex--; }
      },
      error: (err: Error) => {
        this.notify.showNotification('error', constants.apiError);
        console.error('DeleteSentence API error:', err);
      }
    });
  }


  // ===================== DISPOSE / FINAL SUBMIT =====================

  submitCaseForm(): void { this.onDispose(); }

  onDispose(): void {

    // ── 1. Mark all controls as touched ─────────────────────────────────────
    Object.keys(this.caseSubmitForm.controls).forEach(key => {
      this.caseSubmitForm.get(key)?.markAsTouched();
    });

    // ── 2. Block if form is invalid ──────────────────────────────────────────
    if (this.caseSubmitForm.invalid) {
      this.notify.showNotification('error', 'Please fill all required fields');
      return;
    }

    // ── 3. Block if uploaded file has a validation error ─────────────────────
    if (this.files[this.fileType.judgementCopyDoc]?.error) {
      this.notify.showNotification('error', constants.FileSizeExceeding);
      return;
    }

    // ── 4. Remarks explicit check ────────────────────────────────────────────
    if (!this.caseSubmitForm.value.remarks?.trim()) {
      this.notify.showNotification('info', 'Remarks are required before disposing');
      return;
    }

    // ── 5. Collect IDs ───────────────────────────────────────────────────────
    const v = this.caseSubmitForm.value;
    const sentenceIds           = this.sentenceList.map(r => r.sentenceId).filter(id => id > 0);
    const sentenceIdString      = sentenceIds.join(',');
    const groundsFilingAppealId = v.appealProposed === 'yes'
      ? this.getGroundsFilingAppealId(v.groundsForAppeal)
      : '';
    const accusedNames     = this.getAccusedNames();
    const accusedAddresses = this.getAccusedAddresses();

    // ── 6. Build FormData ────────────────────────────────────────────────────
    const formData = new FormData();

    // File field (same pattern as ComplainRegisterComponent)
    formData.append('SelectFile',        this.files[this.fileType.judgementCopyDoc]?.file ?? new Blob());
    formData.append('JudgementCopyDocs', this.files[this.fileType.judgementCopyDoc]?.file?.name || '');

    // Core identifiers
    this.appendFormValue(formData, 'CaseId',    this.caseId || '');
    this.appendFormValue(formData, 'DirRegId',  this.getCaseValue('DirRegId') || this.caseId || '');
    this.appendFormValue(formData, 'Steps',     '5');
    this.appendFormValue(formData, 'CaseStatus', this.getCaseValue('CaseStatus') || '1');
    this.appendFormValue(formData, 'IsDisposal', 'true');

    // Disposal list bound fields
    this.appendFormValue(formData, 'FRNo',               this.getCaseValue('FRNo'));
    this.appendFormValue(formData, 'FIRNo',              this.getCaseValue('FIRNo'));
    this.appendFormValue(formData, 'FIRYear',            this.getCaseValue('FIRYear'));
    this.appendFormValue(formData, 'PoliceStationId',    this.getCaseValue('PoliceStationId'));
    this.appendFormValue(formData, 'TitleOfCase',        this.getCaseValue('TitleOfCase'));
    this.appendFormValue(formData, 'AccusedNames',       accusedNames);
    this.appendFormValue(formData, 'AccusedAddress',     accusedAddresses);
    this.appendFormValue(formData, 'CourtName',          this.getCaseValue('JCourtEng', 'CourtName'));
    this.appendFormValue(formData, 'CNRNo',              this.getCaseValue('CNRNo'));
    this.appendFormValue(formData, 'DierNo',             this.getCaseValue('DierNo'));
    this.appendFormValue(formData, 'ChargeSheetNo',      this.getCaseValue('ChargeSheetNo'));
    this.appendFormValue(formData, 'ChargeSheetDate',    this.getCaseValue('ChargeSheetDate'));
    this.appendFormValue(formData, 'DateBeforeFillingCourt', this.getCaseValue('DateBeforeFillingCourt'));
    this.appendFormValue(formData, 'FirStatusId',        this.getCaseValue('FirStatusId'));
    this.appendFormValue(formData, 'DistrictId',         this.getCaseValue('DistrictId'));
    this.appendFormValue(formData, 'OfficeId',           this.getCaseValue('OfficeId'));
    this.appendFormValue(formData, 'JCourtId',           this.getCaseValue('JCourtId'));

    // Nullable backend fields as blank
    this.appendFormValue(formData, 'ProsecutionYear',  0);
    this.appendFormValue(formData, 'CISNo',            '');
    this.appendFormValue(formData, 'CourtCaseNo',      '');
    this.appendFormValue(formData, 'CourtCaseYear',    0);
    this.appendFormValue(formData, 'ReAgainRegisterBy','');
    this.appendFormValue(formData, 'RepCinNo',         '');

    // Decision
    formData.append('DecisionType',   v.decisionType   || '');
    formData.append('DecisionReason', v.decisionReason || '');

    // Probation / Fine details
    formData.append('ProbationGranted', v.probationGranted || '');
    formData.append('ProbationPeriod',  v.probationGranted === 'yes' ? (v.probationPeriod || '') : '');
    formData.append('FineOrdered',      v.fineOrdered  || '');
    formData.append('FineAmount',       v.fineOrdered  === 'yes' ? (v.fineAmount || '') : '');
    formData.append('UnderSection',     v.underSection || '');

    // Summary / Sections
    formData.append('BriefSummary',      v.briefSummary      || '');
    formData.append('ConvictedSections', v.convictedSections || '');

    // Sentence IDs
    formData.append('SentenceId', sentenceIdString);

    // Conste / Ruling
    formData.append('IsConsteCase',         v.isConsteCase         || '');
    formData.append('RulingCount',          v.rulingCount          != null ? String(v.rulingCount)          : '');
    formData.append('KishanBhaiProceeding', v.kishanBhaiProceeding != null ? String(v.kishanBhaiProceeding) : '');

    // Dispatch
    formData.append('DispatchRegNo', v.dispatchRegNo || '');
    formData.append('DispatchDate',  v.dispatchDate  || '');

    // Appeal
    formData.append('AppealProposed',        v.appealProposed || '');
    formData.append('DateOfRecommendation',  v.appealProposed === 'yes' ? (v.dateOfRecommendation || '') : '');
    formData.append('AppealDispatchRegNo',   v.appealProposed === 'yes' ? (v.appealDispatchRegNo  || '') : '');
    formData.append('GroundsForAppeal',      v.appealProposed === 'yes' ? (v.groundsForAppeal     || '') : '');
    formData.append('GroundsFilingAppeal',   v.appealProposed === 'yes' ? (v.groundsForAppeal     || '') : '');
    formData.append('GroundsFilingAppealID', v.appealProposed === 'yes' ? groundsFilingAppealId        : '');
    formData.append('AppealNotes',           v.appealProposed === 'yes' ? (v.appealNotes          || '') : '');

    // Linked case
    formData.append('LinkedCnr',         v.linkedCnr         || '');
    formData.append('TransferredCaseNo', v.transferredCaseNo || '');
    formData.append('LinkedCaseRemarks', v.linkedCaseRemarks || '');

    // Certified copy dates
    formData.append('CertifiedCopyAppDate',     v.certifiedCopyAppDate     || '');
    formData.append('CertifiedCopyReceiveDate', v.certifiedCopyReceiveDate || '');

    // Remarks
    formData.append('Remarks', v.remarks || '');

    // ── 7. Debug log ─────────────────────────────────────────────────────────
    console.log('Final FormData (CaseId =', this.caseId, '):');
    formData.forEach((value, key) => console.log(`  ${key}:`, value));

    // ── 8. POST ──────────────────────────────────────────────────────────────
    this.api.post(this.url.AddeditDiersubmitRegister(), formData).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification(
            'success',
            res?.dierNoGenrated
              ? `${res.message}, Dier Registration Number : ${res.dierNoGenrated}`
              : (res?.message )
          );
          this.caseSubmitted.emit();
          this.router.navigate(['/case/cash-disposal']);
        } else {
          this.notify.showNotification('error', res?.message );
        }
      },
      error: (err: any) => {
        console.error('onDispose API error:', err);
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }



}