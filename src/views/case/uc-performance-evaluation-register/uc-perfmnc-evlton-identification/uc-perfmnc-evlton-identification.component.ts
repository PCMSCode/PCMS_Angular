import {
  Component, EventEmitter, Input, OnChanges, OnInit,
  Output, SimpleChanges, inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../../shared/services/api.service';
import { UrlService } from '../../../shared/services/url.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { DropdownListInterface } from '../../../shared/model/shared.model';
import { createYearList } from '../../../shared/utils/utils';
import constants from '../../../shared/utils/constants';
import { ECourtCnrSearchComponent } from '../../../shared/components/e-court-cnr-search/e-court-cnr-search.component';
import { SessionContextService } from '../../../shared/services/session-context.service';

@Component({
  selector: 'app-uc-perfmnc-evlton-identification',
  standalone: true,
  imports: [CommonModule, NgSelectModule, ReactiveFormsModule],
  templateUrl: './uc-perfmnc-evlton-identification.component.html',
  styleUrl: './uc-perfmnc-evlton-identification.component.css'
})
export class UcPerfmncEvltonIdentificationComponent implements OnInit, OnChanges {

  // SERVICES
  api    = inject(ApiService);
  url    = inject(UrlService);
  notify = inject(NotificationService);
  dialog = inject(MatDialog);
  sessionContext = inject(SessionContextService);

  // INPUT / OUTPUT
  @Input()  caseId:   any;
  @Input()  caseData: any = null;
  @Output() caseIdentification = new EventEmitter<any>();

  // STATE
  isReadonly = false;

  // DROPDOWN DATA
  thanaDropdown:   DropdownListInterface[] = [];
  firYearDropdown: DropdownListInterface[] = [];

  // FORM
  caseIdentificationForm: FormGroup = new FormGroup({
    regType:       new FormControl('1'),
    searchCaseVia: new FormControl('1'),
    thana:         new FormControl<string | null>(null),
    firNo:         new FormControl('', [Validators.required]),
    firYear:       new FormControl<string | null>(null),
    cisCnr:        new FormControl(''),
  });

  ngOnInit(): void {
    this.firYearDropdown = createYearList(1950);
    this.getPoliceStationDropdown();
    if (this.caseData) this._bindCaseData(this.caseData);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['caseData']?.currentValue) {
      this._bindCaseData(changes['caseData'].currentValue);
    }
  }

  get regTypeValue(): string {
    return String(this.caseIdentificationForm.getRawValue()?.regType ?? '1');
  }

  get searchCaseViaValue(): string {
    return String(this.caseIdentificationForm.getRawValue()?.searchCaseVia ?? '1');
  }

  private _normalizePoliceStation(value: any): string {
    return String(value ?? '')
      .trim()
      .replace(/\s+/g, ' ')
      .toUpperCase();
  }

  private _getThanaValue(data: any): string | null {
    const psName = this._normalizePoliceStation(data?.PSName);
    const matchedStation = this.thanaDropdown.find((item: any) =>
      this._normalizePoliceStation(item?.text) === psName
    );

    if (matchedStation?.value) {
      return String(matchedStation.value).trim();
    }

    const psCode = data?.PSCode ? String(data.PSCode).trim() : '';
    return psCode || null;
  }

  private _bindCaseData(data: any): void {
    if (!data) return;

    this.isReadonly = true;

    this.caseIdentificationForm.patchValue({
      regType:       String(data.RegisterType  ?? '1'),
      searchCaseVia: String(data.SearchCaseVia ?? '1'),
      thana:         this._getThanaValue(data),
      firNo:         data.FIRNo  || '',
      firYear:       data.FIRYear ? String(data.FIRYear) : null,
      cisCnr:        data.CNRNo  || '',
    });

    this.caseIdentificationForm.disable();
  }
  



getPoliceStationDropdown(): void {
  this.api.get(this.url.getPoliceStationDropdown()).subscribe({
    next: (res: any) => {
      this.thanaDropdown = (res?.data || []).map((x: any) => ({
        text:  String(x?.text ?? x?.PSName ?? '').trim(),
        value: String(x?.value ?? x?.PSCode ?? '').trim()
      }));
      if (this.caseData) {
        this._bindCaseData(this.caseData);
      }
    },
    error: (err: Error) => { throw new Error(err?.message); }
  });
}
  

  regCaseIdentification(): void {
    if (this.isReadonly) return;

    if (!this.caseIdentificationForm.valid) {
      this.caseIdentificationForm.markAllAsTouched();
      return;
    }

    const f = this.caseIdentificationForm.value;

    const { roleId: sessionRoleId, districtId: sessionDistrictId, officeId: sessionOfficeId, jCourtId: sessionCourtId } =
      this.sessionContext.getSelectedRoleIds();

    const reqParams = {
      dirRegId:      0,
      steps:         1,
      roleId:        sessionRoleId,
      districtId:    sessionDistrictId,
      officeId:      sessionOfficeId,
      jCourtId:      sessionCourtId,
      registerType:  f.regType,
      searchCaseVia: f.searchCaseVia,
      dierNo:        '',
      cnrNo:         f.cisCnr  || '',
      firNo:         f.firNo   || '',
      firYear:       f.firYear || 0
    };

    this.api.post(this.url.regCaseIdentification(), reqParams).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('success', res.message);
          this.caseIdentification.emit(res?.returnID);
        } else {
          this.notify.showNotification('error', res.message);
        }
      },
      error: (err: Error) => {
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  searnCnrCis(): void {
    if (this.isReadonly) return;

    if (!this.caseIdentificationForm.value.cisCnr) {
      this.notify.showNotification('info', constants.cnrNotAvail);
      return;
    }

    this.api.get(this.url.searchCaseByCNRECourt(this.caseIdentificationForm.value.cisCnr)).subscribe({
      next: (res: any) => {
        if (res.status && !Object.hasOwn(res.data?.data, 'Error')) {
          this.dialog.open(ECourtCnrSearchComponent, {
            width:     '95dvw',
            maxHeight: '85dvh',
            data:      res.data?.data
          });
        } else {
          this.notify.showNotification('error', res.message);
        }
      },
      error: (err: Error) => {
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }
}


