import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApiService } from '../../../shared/services/api.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { UrlService } from '../../../shared/services/url.service';
import { DropdownListInterface } from '../../../shared/model/shared.model';
import constants from '../../../shared/utils/constants';

@Component({
  selector: 'app-uc-perfmnc-evlton-review-submit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './uc-perfmnc-evlton-review-submit.component.html',
  styleUrl: './uc-perfmnc-evlton-review-submit.component.css'
})
export class UcPerfmncEvltonReviewSubmitComponent implements OnInit {

  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);
  router = inject(Router);

  @Input() caseId: any;
  @Input() caseData: any = null;
  @Output() caseSubmitted = new EventEmitter<void>();
  performanceEvaluationList: any[] = [];
  performanceEvaluationEditId = 0;
  isSaving = false;

  yesNoOptions: DropdownListInterface[] = [
    { value: 'yes', text: 'Yes' },
    { value: 'no', text: 'No' },
  ];

  recordLevelOptions: DropdownListInterface[] = [
    { value: '1', text: 'Above Average' },
    { value: '2', text: 'Average' },
    { value: '3', text: 'Below Average' },
  ];

  performanceForm: FormGroup = new FormGroup({
    inspectedRecordDetails: new FormControl('', [Validators.required]),
    isRecordPreparedProperly: new FormControl('yes', [Validators.required]),
    isFactsAndLawDetailed: new FormControl('yes', [Validators.required]),
    isAssistantViewLogical: new FormControl('yes', [Validators.required]),
    isDeputyDirectorViewLogical: new FormControl('yes', [Validators.required]),
    assistantPreparationLevel: new FormControl(null, [Validators.required]),
    deputyDirectorPreparationLevel: new FormControl(null, [Validators.required]),
    remarks: new FormControl('', [Validators.required]),
  });

  ngOnInit(): void {
    this.getPerfEvalReg();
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

  private getDierRegId(): number {
    return Number(this.caseData?.DierRegId ?? this.caseData?.DirRegId ?? this.caseId ?? 0);
  }

  private patchPerformanceForm(source: any): void {
    if (!source) return;

    const assistantPreparationLevel =
      source?.AssistantProsecutionPreparationLevel ?? source?.assistantPreparationLevel ?? null;
    const deputyDirectorPreparationLevel =
      source?.DeputyDirectorPreparationLevel ?? source?.deputyDirectorPreparationLevel ?? null;

    this.performanceForm.patchValue({
      inspectedRecordDetails: source?.ExaminedRecordDetails ?? source?.inspectedRecordDetails ?? '',
      isRecordPreparedProperly: (source?.IsRecordPreparedProperly ?? source?.isRecordPreparedProperly) ? 'yes' : 'no',
      isFactsAndLawDetailed: (source?.IsFactsAndLawDetailed ?? source?.isFactsAndLawDetailed) ? 'yes' : 'no',
      isAssistantViewLogical: (source?.IsAssistantProsecutionViewLogical ?? source?.isAssistantViewLogical) ? 'yes' : 'no',
      isDeputyDirectorViewLogical: (source?.IsDeputyDirectorViewLogical ?? source?.isDeputyDirectorViewLogical) ? 'yes' : 'no',
      assistantPreparationLevel: assistantPreparationLevel != null && assistantPreparationLevel !== '' ? String(assistantPreparationLevel) : null,
      deputyDirectorPreparationLevel: deputyDirectorPreparationLevel != null && deputyDirectorPreparationLevel !== '' ? String(deputyDirectorPreparationLevel) : null,
      remarks: source?.Remarks ?? source?.remarks ?? '',
    });
  }

  getPerfEvalReg(): void {
    const DierRegId = this.getDierRegId();
    if (!DierRegId) return;

    this.api.get(this.url.GetPerfEvalRegByDierId(), { DierRegId }).subscribe({
      next: (res: any) => {
        this.performanceEvaluationList = res?.status ? (res?.data ?? []) : [];
      },
      error: (err: Error) => {
        this.performanceEvaluationList = [];
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  onBack(): void {
    this.router.navigate(['/case/uc-performance-evaluation']);
  }

onClear(): void {
    this.performanceForm.reset({
      inspectedRecordDetails: '',
      isRecordPreparedProperly: 'yes',       
      isFactsAndLawDetailed: 'yes',          
      isAssistantViewLogical: 'yes',        
      isDeputyDirectorViewLogical: 'yes',    
      assistantPreparationLevel: null,
      deputyDirectorPreparationLevel: null,
      remarks: '',
    });
    this.performanceEvaluationEditId = 0;
}

  private buildPerformancePayload(): any | null {
    if (!this.performanceForm.valid) {
      this.performanceForm.markAllAsTouched();
      this.notify.showNotification('info', constants.ALL_MANDATE);
      return null;
    }

    const formValue = this.performanceForm.getRawValue();

    return {
      PerfEvalRegId: this.performanceEvaluationEditId || 0,
      DierRegId: this.getDierRegId(),
      DierNo: this.caseData?.DierNo ?? '',
      FIRNo: this.caseData?.FIRNo ?? '',
      FIRYear: this.caseData?.FIRYear ?? null,
      FIRDt: this.formatDate(this.caseData?.FIRDt),
      ExaminedRecordDetails: formValue.inspectedRecordDetails?.trim() || '',
      IsRecordPreparedProperly: formValue.isRecordPreparedProperly === 'yes',
      IsFactsAndLawDetailed: formValue.isFactsAndLawDetailed === 'yes',
      IsAssistantProsecutionViewLogical: formValue.isAssistantViewLogical === 'yes',
      IsDeputyDirectorViewLogical: formValue.isDeputyDirectorViewLogical === 'yes',
      AssistantProsecutionPreparationLevel: Number(formValue.assistantPreparationLevel || 0),
      DeputyDirectorPreparationLevel: Number(formValue.deputyDirectorPreparationLevel || 0),
      Remarks: formValue.remarks?.trim() || '',
    };
  }

  submitCaseForm(): void {
    this.savePerformanceEvaluation();
  }

  editPerformanceEvaluation(row: any): void {
    if (!row) return;

    this.performanceEvaluationEditId = Number(row?.PerfEvalRegId ?? 0);
    this.patchPerformanceForm(row);
  }

  deletePerformanceEvaluation(row: any): void {
    const perfEvalRegId = Number(row?.PerfEvalRegId ?? 0);
    if (!perfEvalRegId) {
      this.notify.showNotification('error', 'Performance evaluation id not found');
      return;
    }

    this.api.post(this.url.DeletePerfEvalReg(perfEvalRegId), {}).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('delete', res?.message );
          if (this.performanceEvaluationEditId === perfEvalRegId) {
            this.onClear();
          }
          this.getPerfEvalReg();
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

  savePerformanceEvaluation(): void {
    const reqParams = this.buildPerformancePayload();
    if (!reqParams) return;

    this.isSaving = true;
    this.api.post(this.url.AddEditPerformanceEvaluationRegister(), reqParams).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        if (res?.status) {
          this.notify.showNotification('success', res?.message);
          this.performanceEvaluationEditId = Number(res?.returnID ?? this.performanceEvaluationEditId ?? 0);
          this.onClear();
          this.getPerfEvalReg();
          this.router.navigate(['/case/uc-performance-evaluation']);          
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
