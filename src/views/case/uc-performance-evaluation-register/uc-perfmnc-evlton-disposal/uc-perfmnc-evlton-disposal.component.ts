import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApiService } from '../../../shared/services/api.service';
import { UrlService } from '../../../shared/services/url.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { DatePickerComponent } from '../../../shared/components/date-picker/date-picker.component';
import { DropdownListInterface } from '../../../shared/model/shared.model';
import constants from '../../../shared/utils/constants';

interface SentenceRow {
  sentenceId: number;
  section: string;
  sentenceType: string;
  period: string;
  fine: string;
  remarks: string;
}

@Component({
  selector: 'app-uc-perfmnc-evlton-disposal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule, DatePickerComponent],
  templateUrl: './uc-perfmnc-evlton-disposal.component.html',
  styleUrl: './uc-perfmnc-evlton-disposal.component.css'
})
export class UcPerfmncEvltonDisposalComponent implements OnInit {

  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);
  router = inject(Router);

  @Input() caseId: any;
  @Input() caseData: any = null;
  @Output() caseSubmitted = new EventEmitter<void>();

  decisionTypeDropdown: DropdownListInterface[] = [];
  decisionReasonDropdown: DropdownListInterface[] = [];

  yesNoDropdown: DropdownListInterface[] = [
    { value: 'yes', text: 'Yes' },
    { value: 'no', text: 'No' },
  ];

  groundsForAppealDropdown: DropdownListInterface[] = [
    { value: 'legal_error', text: 'Legal Error' },
    { value: 'evidence_issue', text: 'Evidence Issue' },
    { value: 'other', text: 'Other' },
  ];

  isReadOnly = true;
  disposalRegId = 0;
  judgementPreviewUrl = '';
  sentenceList: SentenceRow[] = [];
  disposalCaseData: any = null;

  caseSubmitForm: FormGroup = new FormGroup({
    decisionType: new FormControl(null, Validators.required),
    decisionReason: new FormControl(null, Validators.required),
    probationGranted: new FormControl(null, Validators.required),
    probationPeriod: new FormControl(null),
    fineOrdered: new FormControl(null),
    fineAmount: new FormControl(null),
    underSection: new FormControl(null),
    briefSummary: new FormControl(null),
    convictedSections: new FormControl(null),
    isConsteCase: new FormControl(null, Validators.required),
    rulingCount: new FormControl(null),
    kishanBhaiProceeding: new FormControl(null),
    dispatchRegNo: new FormControl(null),
    dispatchDate: new FormControl(null),
    appealProposed: new FormControl(null, Validators.required),
    dateOfRecommendation: new FormControl(null),
    appealDispatchRegNo: new FormControl(null),
    groundsForAppeal: new FormControl(null),
    appealNotes: new FormControl(null),
    linkedCnr: new FormControl(null),
    transferredCaseNo: new FormControl(null),
    linkedCaseRemarks: new FormControl(null),
    certifiedCopyAppDate: new FormControl(null),
    certifiedCopyReceiveDate: new FormControl(null),
    remarks: new FormControl('', Validators.required),
  });

  ngOnInit(): void {
    this.disposalCaseData = this.caseData ?? history.state?.caseData ?? null;
    this.getDecisionTypeDropdown();
    this.getDisposalByDierId();
  }

  getDecisionTypeDropdown(): void {
    this.api.get(this.url.getDecisionTypeDropDownlist()).subscribe({
      next: (res: any) => {
        this.decisionTypeDropdown = (res.data || []).map((item: any) => ({
          value: item.value,
          text: item.text,
        }));
      },
      error: (err: Error) => { throw new Error(err?.message); }
    });
  }

  getDecisionReasonDropdown(decisionTypeId: any): void {
    this.decisionReasonDropdown = [];
    if (!decisionTypeId) return;

    this.api.get(this.url.getReasonDropdown(decisionTypeId)).subscribe({
      next: (res: any) => {
        this.decisionReasonDropdown = (res.data || []).map((item: any) => ({
          value: item.value,
          text: item.text,
        }));
      },
      error: (err: Error) => { throw new Error(err?.message); }
    });
  }

  private getDierRegId(): number {
    return Number(this.disposalCaseData?.DierRegId ?? this.disposalCaseData?.DirRegId ?? this.caseId ?? 0);
  }

  private getYesNoValue(value: any): 'yes' | 'no' | null {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'boolean') return value ? 'yes' : 'no';

    const normalized = String(value).trim().toLowerCase();
    if (['yes', 'true', '1'].includes(normalized)) return 'yes';
    if (['no', 'false', '0'].includes(normalized)) return 'no';
    return null;
  }

  private getSentenceRows(source: any): SentenceRow[] {
    const sentenceSource = Array.isArray(source) ? source : [];
    return sentenceSource.map((item: any) => ({
      sentenceId: Number(item?.SentenceId ?? item?.sentenceId ?? 0),
      section: item?.Section ?? item?.section ?? '',
      sentenceType: item?.SentenceType ?? item?.sentenceType ?? '',
      period: item?.Period ?? item?.period ?? '',
      fine: item?.Fine ?? item?.fine ?? item?.FineAmount ?? item?.fineAmount ?? '',
      remarks: item?.Remarks ?? item?.remarks ?? '',
    }));
  }

  private patchDisposalForm(source: any): void {
    if (!source) return;

    const decisionType = source?.DecisionTypeId ?? source?.DecisionType ?? source?.decisionTypeId ?? source?.decisionType ?? null;
    const decisionReason = source?.DecisionReasonId ?? source?.DecisionReason ?? source?.decisionReasonId ?? source?.decisionReason ?? null;

    this.disposalRegId = Number(source?.DisposalRegId ?? source?.disposalRegId ?? 0);

    this.caseSubmitForm.patchValue({
      decisionType,
      decisionReason,
      probationGranted: this.getYesNoValue(source?.IsProbationGranted ?? source?.ProbationGranted ?? source?.isProbationGranted ?? source?.probationGranted),
      probationPeriod: source?.ProbationGrantedPeriod ?? source?.ProbationPeriod ?? source?.probationGrantedPeriod ?? source?.probationPeriod ?? null,
      fineOrdered: this.getYesNoValue(source?.IsFineCompensationOrdered ?? source?.FineOrdered ?? source?.isFineCompensationOrdered ?? source?.fineOrdered),
      fineAmount: source?.FineCompensationOrderedAmount ?? source?.FineAmount ?? source?.fineCompensationOrderedAmount ?? source?.fineAmount ?? null,
      underSection: source?.UnderSection ?? source?.underSection ?? null,
      briefSummary: source?.JudgmentSummary ?? source?.BriefSummary ?? source?.judgmentSummary ?? source?.briefSummary ?? null,
      convictedSections: source?.SectionsConvicted ?? source?.ConvictedSections ?? source?.sectionsConvicted ?? source?.convictedSections ?? null,
      isConsteCase: this.getYesNoValue(source?.IsContestedCase ?? source?.IsConsteCase ?? source?.isContestedCase ?? source?.isConsteCase),
      rulingCount: source?.PresentedRulingNo ?? source?.RulingCount ?? source?.presentedRulingNo ?? source?.rulingCount ?? null,
      kishanBhaiProceeding: this.getYesNoValue(source?.IsActionsProposedUnderNirbhaya ?? source?.KishanBhaiProceeding ?? source?.isActionsProposedUnderNirbhaya ?? source?.kishanBhaiProceeding),
      dispatchRegNo: source?.DispatchRegNo ?? source?.dispatchRegNo ?? null,
      dispatchDate: source?.DispatchDate ?? source?.dispatchDate ?? null,
      appealProposed: this.getYesNoValue(source?.IsAppealProposed ?? source?.AppealProposed ?? source?.isAppealProposed ?? source?.appealProposed),
      dateOfRecommendation: source?.RecommendationDate ?? source?.DateOfRecommendation ?? source?.recommendationDate ?? source?.dateOfRecommendation ?? null,
      appealDispatchRegNo: source?.AppealDispatchRegNo ?? source?.appealDispatchRegNo ?? null,
      groundsForAppeal: source?.GroundsFilingAppeal ?? source?.GroundsForAppeal ?? source?.groundsFilingAppeal ?? source?.groundsForAppeal ?? null,
      appealNotes: source?.Specifications ?? source?.AppealNotes ?? source?.specifications ?? source?.appealNotes ?? null,
      linkedCnr: source?.LinkedCNR ?? source?.LinkedCnr ?? source?.linkedCNR ?? source?.linkedCnr ?? null,
      transferredCaseNo: source?.TransferredClubbed ?? source?.TransferredCaseNo ?? source?.transferredClubbed ?? source?.transferredCaseNo ?? null,
      linkedCaseRemarks: source?.LinkedCaseRemarks ?? source?.linkedCaseRemarks ?? null,
      certifiedCopyAppDate: source?.RequestingApplicationDate ?? source?.CertifiedCopyAppDate ?? source?.requestingApplicationDate ?? source?.certifiedCopyAppDate ?? null,
      certifiedCopyReceiveDate: source?.ReceivingApplicationDate ?? source?.CertifiedCopyReceiveDate ?? source?.receivingApplicationDate ?? source?.certifiedCopyReceiveDate ?? null,
      remarks: source?.Remarks ?? source?.remarks ?? '',
    });

    if (decisionType) {
      this.getDecisionReasonDropdown(decisionType);
    }

    this.judgementPreviewUrl =
      source?.JudgementCopyDocs ??
      source?.JudgementCopyFile ??
      source?.judgementCopyDocs ??
      source?.judgementCopyFile ??
      '';

    this.caseSubmitForm.disable({ emitEvent: false });
  }

  getDisposalByDierId(): void {
    const DierRegId = this.getDierRegId();
    if (!DierRegId) return;

    this.api.get(this.url.GetDisposalByDierId(), { DierRegId }).subscribe({
      next: (res: any) => {
        if (!res?.status) return;

        const disposalData = Array.isArray(res?.data) ? res.data[0] : res?.data;
        this.patchDisposalForm(disposalData);
        this.getSentencebyidList();
      },
      error: (err: Error) => {
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  getSentencebyidList(): void {
    if (!this.disposalRegId) {
      this.sentenceList = [];
      return;
    }

    this.api.get(this.url.GetSentencebyidList(), { DisposalGroupNo: this.disposalRegId }).subscribe({
      next: (res: any) => {
        this.sentenceList = res?.status ? this.getSentenceRows(res?.data ?? []) : [];
      },
      error: (err: Error) => {
        this.sentenceList = [];
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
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
    return;
  }

  onFileChange(_event: any): void {
    return;
  }

  viewFile(): void {
    if (!this.judgementPreviewUrl) return;
    window.open(`${this.url.getFileUrl(this.judgementPreviewUrl)}`, '_blank');
  }

  submitCaseForm(): void {
    this.caseSubmitted.emit();
  }
}
