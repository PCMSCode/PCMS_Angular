import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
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
  selector: 'app-case-identification',
  standalone: true,
  imports: [CommonModule, NgSelectModule, ReactiveFormsModule],
  templateUrl: './case-identification.component.html',
  styleUrl: './case-identification.component.css'
})
export class CaseIdentificationComponent implements OnInit {
  private readonly CNR_REGEX = /^[A-Za-z]{4}\d{12}$/;

  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);
  dialog = inject(MatDialog);
  sessionContext = inject(SessionContextService);

  @Input() caseId: any;
  @Output() caseIdentification = new EventEmitter<any>();
  @Output() cctnsDataReceived = new EventEmitter<any>(); 
  @Output() regTypeChanged = new EventEmitter<string>();

  cctnsSuccess = false;
  cctnsData: any = null;

  thanaDropdown: DropdownListInterface[] = [];
  firYearDropdown: DropdownListInterface[] = [];
  departmentDropdown: DropdownListInterface[] = [];

  caseIdentificationForm: FormGroup = new FormGroup({
    regType: new FormControl('1'),
    searchCaseVia: new FormControl('1'),
    thana: new FormControl(null, [Validators.required]),
    firNo: new FormControl('', [
      Validators.required,
      Validators.maxLength(15),
      Validators.pattern(/^[A-Za-z0-9]{1,15}$/),
    ]),
    firYear: new FormControl(null, [Validators.required]),
    cisCnr: new FormControl(''),
    department: new FormControl(null),
    offenceReportNo: new FormControl(''),
  });

  ngOnInit(): void {
    this.firYearDropdown = createYearList(1950);
    this.getPoliceStationDropdown();
    this.getFirDepartmentDropdown();
    this.caseIdentificationForm.get('regType')?.valueChanges.subscribe(() => {
      this.updateDynamicValidators();
      this.syncStepUnlockState();
    });
    this.caseIdentificationForm.get('searchCaseVia')?.valueChanges.subscribe(() => {
      this.updateDynamicValidators();
      this.syncStepUnlockState();
    });
    this.updateDynamicValidators();
    this.syncStepUnlockState();
  }

  isFirDetailsFilled(): boolean {
    const f = this.caseIdentificationForm.value;
    if (this.isDepartmentalFirSearch) {
      return !!(f.department && f.firNo && f.firYear);
    }
    return !!(f.thana && f.firNo && f.firYear);
  }

  /** Returns true when Final Register (FR) is selected */
  get isFR(): boolean {
    return this.caseIdentificationForm.get('regType')?.value === '2';
  }

  get isDiarRegister(): boolean {
    return this.caseIdentificationForm.get('regType')?.value === '1';
  }

  get isDepartmentalFirSearch(): boolean {
    return this.caseIdentificationForm.get('searchCaseVia')?.value === '3';
  }

  /** Called on every Register Type radio change */
  onRegTypeChange(): void {
    const type = this.caseIdentificationForm.get('regType')?.value;
    this.regTypeChanged.emit(type);
    this.cctnsSuccess = false;
    this.cctnsData = null;
    this.updateDynamicValidators();
    this.syncStepUnlockState();
  }

  private updateDynamicValidators(): void {
    const thanaControl = this.caseIdentificationForm.get('thana');
    const firNoControl = this.caseIdentificationForm.get('firNo');
    const firYearControl = this.caseIdentificationForm.get('firYear');
    const cisCnrControl = this.caseIdentificationForm.get('cisCnr');
    const departmentControl = this.caseIdentificationForm.get('department');
    const offenceReportNoControl = this.caseIdentificationForm.get('offenceReportNo');

    if (this.isDepartmentalFirSearch) {
      thanaControl?.clearValidators();
      firNoControl?.setValidators([
        Validators.required,
        Validators.maxLength(4),
        Validators.pattern(/^\d{1,4}$/),
      ]);
      firYearControl?.setValidators([Validators.required]);
      cisCnrControl?.clearValidators();
      departmentControl?.setValidators([Validators.required]);
      offenceReportNoControl?.clearValidators();

      thanaControl?.setValue(null, { emitEvent: false });
      cisCnrControl?.setValue('', { emitEvent: false });
      offenceReportNoControl?.setValue('', { emitEvent: false });
    } else if (this.caseIdentificationForm.get('searchCaseVia')?.value === '1') {
      thanaControl?.setValidators([Validators.required]);
      firNoControl?.setValidators([
        Validators.required,
        Validators.maxLength(4),
        Validators.pattern(/^\d{1,4}$/),
      ]);
      firYearControl?.setValidators([Validators.required]);
      cisCnrControl?.clearValidators();
      departmentControl?.clearValidators();
      offenceReportNoControl?.clearValidators();
      departmentControl?.setValue(null, { emitEvent: false });
      offenceReportNoControl?.setValue('', { emitEvent: false });
      cisCnrControl?.setValue('', { emitEvent: false });
    } else {
      thanaControl?.clearValidators();
      firNoControl?.clearValidators();
      firYearControl?.clearValidators();
      cisCnrControl?.setValidators([
        Validators.required,
        Validators.minLength(16),
        Validators.maxLength(16),
        Validators.pattern(this.CNR_REGEX),
      ]);
      departmentControl?.clearValidators();
      offenceReportNoControl?.clearValidators();

      thanaControl?.setValue(null, { emitEvent: false });
      firNoControl?.setValue('', { emitEvent: false });
      firYearControl?.setValue(null, { emitEvent: false });
      departmentControl?.setValue(null, { emitEvent: false });
      offenceReportNoControl?.setValue('', { emitEvent: false });
    }

    thanaControl?.updateValueAndValidity({ emitEvent: false });
    firNoControl?.updateValueAndValidity({ emitEvent: false });
    firYearControl?.updateValueAndValidity({ emitEvent: false });
    cisCnrControl?.updateValueAndValidity({ emitEvent: false });
    departmentControl?.updateValueAndValidity({ emitEvent: false });
    offenceReportNoControl?.updateValueAndValidity({ emitEvent: false });
  }

  private syncStepUnlockState(): void {
    if (this.isFR || this.isDepartmentalFirSearch) {
      this.cctnsDataReceived.emit({ unlocked: true });
      return;
    }

    this.cctnsDataReceived.emit(this.cctnsSuccess ? this.cctnsData : null);
  }

  getInvestigatingOfficer(raw: string | undefined): string {
    if (!raw) return '—';
    try {
      const parsed = JSON.parse(raw.trim());
      const officer = Array.isArray(parsed) ? parsed[0] : parsed;
      return `${officer?.name || ''}${officer?.rank ? ' (' + officer.rank + ')' : ''}`.trim() || '—';
    } catch { return raw; }
  }

  onFirNoKeyPress(event: KeyboardEvent): boolean {
    const key = event.key;
    // allow navigation/edit keys
    if (key.length !== 1) return true;

    if (!/^[A-Za-z0-9]$/.test(key)) {
      event.preventDefault();
      return false;
    }

    const current = (event.target as HTMLInputElement).value ?? '';
    if (current.length >= 15) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  getPoliceStationDropdown(): void {
    this.api.get(this.url.getPoliceStationDropdownall()).subscribe({
      next: (res: any) => {
        this.thanaDropdown = (res.data || []).map((item: any) => ({
          ...item,
          text: `${item.text} (${item.value})`
        }));
      },
      // next:  (res: any) => { this.thanaDropdown = res.data; },
      error: (err: Error) => { throw new Error(err?.message); }
    });
  }

  getFirDepartmentDropdown(): void {
    this.api.get(this.url.getFirDepartmentcaseList(0)).subscribe({
      next: (res: any) => {
        const data = res?.data || [];
        this.departmentDropdown = (Array.isArray(data) ? data : []).map((item: any) => ({
          ...item,
          value: item?.value !== undefined && item?.value !== null ? `${item.value}` : item?.value
        }));
      },
      error: (err: Error) => {
        this.departmentDropdown = [];
        console.error(err?.message);
      }
    });
  }

  onCctnsSearch(): void {
    if (this.cctnsSuccess) return;

    if (!this.isFirDetailsFilled()) {
      this.caseIdentificationForm.get('thana')?.markAsTouched();
      this.caseIdentificationForm.get('firNo')?.markAsTouched();
      this.caseIdentificationForm.get('firYear')?.markAsTouched();
      return;
    }

    // // ── TEMPORARY MOCK DATA (remove when API is ready) ──
    // const MOCK_RESPONSE = {
    //   status: true,
    //   message: 'Success',
    //   data: {
    //     firDetails: {
    //       firNumber: '27564051250030', firDate: '2025-12-26 10:06:36',
    //       policeStationCode: '27564051', policeStationName: 'BAR',
    //       investigatingOfficer: '[{"name": "Prahlad Ray Gurjar", "rank": "निरीक्षक"}]'
    //     },
    //     chargeSheetDetails: [{ chargeSheetNumber: '2756405125003001', chargeSheetDate: '2026-02-10 10:33:09', investigatingOfficer: '{"name": "Prahlad Ray Gurjar", "rank": "I (Inspector)"}', Classification: 'BNS/BNSS', Act: 'Indian Penal Code,1860', Section: 'Section 302–Murder' }],
    //     sectionsAndActs: [{ gdNum: '27564051250030', actId: '3039', actValue: 'लैंगिक अपराधों से बालकों का सरंक्षण  अधिनियम (संशोधित), 2012, 2019', sectionId: '3039-4', sectionValue: '4' }],
    //     accusedDetails: [{ fullName: 'Vikas', permanentAddress: 'Beawer', policeStation: 'BAR', district: 'BEAWAR', state: 'RAJASTHAN', pinCode: 'Not Available', age: 22, gender: 'Male', isGovernmentEmployee: 'False', isAbscondingOrNot: 'False', status: 'NOT ARRESTED', arrestBailStatus: 'False' }],
    //     complainantDetails: { fullName: 'abhinaar', contactNumber: '91 3658914567', permanentAddress: '', policeStation: 'BAR', district: 'BEAWAR', state: 'RAJASTHAN', pinCode: 'Not Available' },
    //     victimDetails: [{ fullName: 'abhinaar', contactNumber: '91 3658914567', permanentAddress: '', policeStation: 'BAR', district: 'BEAWAR', state: 'RAJASTHAN', pinCode: 'Not Available' }],
    //     courtInformation: { empty: true },
    //     fileRoomDetails: [
    //       { fileSrno: 27564051250030, fileName: 'IIF-1.pdf', moduleName: 'IIF-1', regDate: '26/12/2025', docId: '27564051250030,tfr' },
    //       { fileSrno: 2756405125003001, fileName: 'download.pdf', moduleName: 'IIF-1', regDate: '26/12/2025', docId: '2756405125003001,tffu' },
    //       { fileSrno: 27564051250030000, fileName: 'Case_Diary_01.pdf', moduleName: 'Case Diary Jasper', regDate: '26/12/2025', docId: '27564051250030001,tcd' },
    //       { fileSrno: 2756405125003001, fileName: 'IIF-5.pdf', moduleName: 'IIF-5', regDate: '10/02/2026', docId: '2756405125003001,tfrp' }
    //     ]
    //   }
    // };
    // this._handleCctnsResponse(MOCK_RESPONSE);
    // return;
    // // ── END MOCK (uncomment API below when ready) ──
    
    const f = this.caseIdentificationForm.getRawValue();
    const reqParams = {
      thanaId: f.thana,
      firNo: f.firNo || '',
      firYear: f.firYear || 0
    };

    this.api.post(this.url.searchCaseByCctnslive(reqParams.thanaId, reqParams.firNo, reqParams.firYear)).subscribe({
      next:  (res: any)  => { this._handleCctnsResponse(res); },
      error: (err: Error) => {
        this.notify.showNotification('error', constants.apiError);
        this.syncStepUnlockState();
        this.reloadPageAfterResponse();
        console.error(err?.message);
      }
    });

  }

  private _handleCctnsResponse(res: any): void {
    const data = res?.data;
    const firDetails = data?.firDetails;
    const dataStatus = String(data?.status ?? '').trim().toUpperCase();

    const isFirDetailsPresent =
      !!firDetails && typeof firDetails === 'object' && Object.keys(firDetails).length > 0;

    if (res?.status && data && isFirDetailsPresent && dataStatus !== 'FIR_DETAILS_NOT_FOUND') {
      this.cctnsData = data;
      this.cctnsSuccess = true;
      this.notify.showNotification('success', res?.message || 'Success');
      this.syncStepUnlockState();
      return;
    }

    const errorMessage =
      String(data?.message ?? res?.message ?? 'FIR details not found').trim() || 'FIR details not found';
    this.notify.showNotification('error', errorMessage);
    this.cctnsSuccess = false;
    this.cctnsData = null;
    this.syncStepUnlockState();
    this.reloadPageAfterResponse();
  }

  private reloadPageAfterResponse(): void {
    setTimeout(() => globalThis.location.reload(), 4000);
  }

  regCaseIdentification(): void {
    if (!this.caseIdentificationForm.valid) { this.caseIdentificationForm.markAllAsTouched(); return; }
    const f = this.caseIdentificationForm.value;

    const { roleId: sessionRoleId, districtId: sessionDistrictId, officeId: sessionOfficeId, jCourtId: sessionCourtId } =
      this.sessionContext.getSelectedRoleIds();

    const selectedDeptValue = this.isDepartmentalFirSearch ? f.department : null;
    const selectedDept = this.departmentDropdown.find((x: any) => `${x?.value}` === `${selectedDeptValue}`);
    const firDeptID = selectedDept?.value !== undefined && selectedDept?.value !== null
      ? Number.parseInt(`${selectedDept.value}`, 10)
      : 0;
    const reqParams = {
      dirRegId: 0,
      steps: 1,
      roleId: sessionRoleId,
      districtId: sessionDistrictId,
      officeId: sessionOfficeId,
      jCourtId: sessionCourtId,
      registerType: f.regType,
      searchCaseVia: f.searchCaseVia,
      dierNo: '',
      cnrNo: f.cisCnr || '',
      firNo: f.firNo || '',
      firYear: f.firYear || 0,
      psCode: this.isDepartmentalFirSearch ? '' : (f.thana || ''),
      firDeptID: this.isDepartmentalFirSearch && Number.isFinite(firDeptID) ? firDeptID : 0
    };
    this.api.post(this.url.regCaseIdentification(), reqParams).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('success', res.message);
          this.caseIdentification.emit(res?.returnID);
        }
        else { this.notify.showNotification('error', res.message); }
      },
      error: (err: Error) => { this.notify.showNotification('error', constants.apiError); throw new Error(err?.message); }
    });
  }

  searnCnrCis(): void {
    const raw = this.caseIdentificationForm.value.cisCnr;
    const cnr = String(raw ?? '').trim().toUpperCase();

    if (!cnr) {
      this.notify.showNotification('info', constants.cnrNotAvail);
      return;
    }

    // normalize once so validators + API see same value
    if (cnr !== raw) {
      this.caseIdentificationForm.patchValue({ cisCnr: cnr }, { emitEvent: false });
    }

    if (!this.CNR_REGEX.test(cnr)) {
      this.notify.showNotification('error', 'Invalid CNR format. Example: RJAL0200XXXXX016');
      return;
    }

    this.api.get(this.url.searchCaseByCNRECourt(cnr)).subscribe({
      next: (res: any) => {
        const payload = res?.data?.data;
        const apiError = payload?.Error;

        if (res?.status && payload && !apiError) {
          const dialogRef = this.dialog.open(ECourtCnrSearchComponent, {
            width: '95dvw',
            maxHeight: '85dvh',
            data: res.data?.data
          });

          dialogRef.afterClosed().subscribe((result: any) => {
            if (result?.action !== 'use_fir_details') return;
            this.applyFirDetailsFromECourt(result);
          });
        } else {
          const message =
            String(apiError ?? res?.data?.message ?? res?.message ?? 'Invalid CNR').trim() || 'Invalid CNR';
          this.notify.showNotification('error', message);
        }
      },
      error: (err: Error) => { this.notify.showNotification('error', constants.apiError); throw new Error(err?.message); }
    });
  }

  private applyFirDetailsFromECourt(payload: any): void {
    const policeStationRaw = payload?.police_station;
    const firNoRaw = payload?.fir_no;
    const firYearRaw = payload?.fir_year;

    const thanaValue = this.findThanaValue(policeStationRaw);
    const firYearValue = this.parseYear(firYearRaw);
    const firNoValue = this.parseFirNo(firNoRaw);

    this.caseIdentificationForm.patchValue(
      {
        searchCaseVia: '1',
        thana: thanaValue,
        firNo: firNoValue,
        firYear: firYearValue
      },
      { emitEvent: true }
    );

    this.caseIdentificationForm.get('thana')?.markAsTouched();
    this.caseIdentificationForm.get('firNo')?.markAsTouched();
    this.caseIdentificationForm.get('firYear')?.markAsTouched();

    if (!thanaValue) {
      this.notify.showNotification('info', 'Thana mapping not found. Please select Thana manually.');
    }

    setTimeout(() => {
      const el = globalThis.document?.getElementById('firNo');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (el as HTMLInputElement | null)?.focus?.();
    }, 50);
  }

  private normalizeString(value: any): string {
    if (value === null || value === undefined) return '';
    return `${value}`.trim();
  }

  private normalizeForCompare(value: any): string {
    const raw = this.normalizeString(value);
    if (!raw) return '';
    return raw
      .replace(/\(.*?\)$/g, '') // drop trailing "(code)" like "NAME (123)"
      .replace(/[|]/g, ' ') // treat "|" as separator
      .replace(/[^\p{L}\p{N}\s]/gu, ' ') // keep letters/numbers (incl. Hindi), normalize punctuation
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
  }

  private findThanaValue(policeStation: any): any {
    const inputRaw = this.normalizeString(policeStation);
    const input = this.normalizeForCompare(inputRaw);
    if (!input) return null;

    const exact = this.thanaDropdown.find(
      (x: any) => this.normalizeForCompare(x?.value) === input || this.normalizeForCompare(x?.text) === input
    );
    if (exact) return exact.value;

    const byPart = this.thanaDropdown.find((x: any) => {
      const textRaw = this.normalizeString(x?.text);
      if (!textRaw) return false;

      const withoutCode = textRaw.replace(/\(.*?\)$/g, '').trim();
      const englishPart = withoutCode.split('|')[0]?.trim();

      const candidates = [
        this.normalizeForCompare(withoutCode),
        this.normalizeForCompare(englishPart),
        this.normalizeForCompare(x?.value)
      ].filter(Boolean);

      return candidates.includes(input);
    });
    if (byPart) return byPart.value;

    const fuzzy = this.thanaDropdown.find((x: any) => {
      const candidate = this.normalizeForCompare(x?.text);
      if (!candidate) return false;
      if (input.length < 5) return false;
      return candidate.includes(input) || input.includes(candidate);
    });
    return fuzzy?.value ?? null;
  }

  private parseYear(value: any): any {
    const v = this.normalizeString(value);
    if (!v) return null;
    const y = Number.parseInt(v, 10);
    if (!Number.isFinite(y)) return null;
    // firYearDropdown values are strings (see createYearList), so return string for binding
    return `${y}`;
  }

  private parseFirNo(value: any): string {
    const v = this.normalizeString(value);
    if (!v) return '';
    const onlyDigits = v.replace(/[^\d]/g, '');
    return onlyDigits.slice(0, 4);
  }
}
