import { Component, EventEmitter, inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { DatePickerComponent } from '../../../shared/components/date-picker/date-picker.component';
import { WordsRestrictService } from '../../../shared/services/words-restrict.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { ApiService } from '../../../shared/services/api.service';
import { UrlService } from '../../../shared/services/url.service';
import { DropdownListInterface } from '../../../shared/model/shared.model';
import constants from '../../../shared/utils/constants';

@Component({
  selector: 'app-witness-entry-parties',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule, DatePickerComponent],
   templateUrl: './witness-entry-parties.component.html',
  styleUrl: './witness-entry-parties.component.css'
})

export class WitnessEntryPartiesComponent implements OnInit, OnChanges {

  restrictKeys = inject(WordsRestrictService);
  notify       = inject(NotificationService);
  api          = inject(ApiService);
  url          = inject(UrlService);

  @Input()  caseId:   any;
  @Input()  caseData: any     = null;
  @Input()  regType:  string  = '1';    
  @Output() caseParty = new EventEmitter<any>();

  get isFR(): boolean { return this.regType === '2'; }
  get victimSectionHeading(): string {
    return this.victimWitnessForm.get('isVictim')?.value == 1
      ? 'Add New पीड़ित / परिवादी विवरण (Victim)'
      : 'Add New पीड़ित / परिवादी विवरण (Witness)';
  }

  // ===================== STATE =====================
  isReadonly:          boolean = false;
  statusDropdown:      DropdownListInterface[] = [];
  accusedList:         any[] = [];
  victimWitnessList:   any[] = [];
  readonlyVictimWitnessList: any[] = [];
  editableVictimWitnessList: any[] = [];
  initialVictimWitnessIds: number[] = [];
  hasCapturedInitialVictimWitnessList = false;
  accusedEditId:       any;
  victimWitnessEditId: any;
  showVictimEntryForm  = false;
  showVictimEditableGrid = false;
  showConstituencyDetails = false;
  sanctionFile:       { file?: File; error?: string } | null = null;
  sanctionPreviewUrl: string | null = null; 
  cctnsAccusedList: any[] = [];
  cctnsVictimList:  any[] = [];
  witnessAttendanceList: any[] = [];
  witnessAttendanceEditId = 0;
  isWitnessAttendanceLoading = false;

  genderDropdown: DropdownListInterface[] = [
    { value: '1', text: 'Male' }, { value: '2', text: 'Female' }, { value: '3', text: 'Other' },
  ];

  mpMlaDropdown: DropdownListInterface[] = [
    { value: '1', text: 'None / कोई नहीं' }, { value: '2', text: 'MP / सांसद' },
    { value: '3', text: 'MLA / विधायक' },    { value: '4', text: 'Councilor / पार्षद' },
    { value: '5', text: 'Other / अन्य' },
  ];

  accusedForm: FormGroup = new FormGroup({
    accusedName:         new FormControl('',   [Validators.required]),
    accusedAddress:      new FormControl('',   [Validators.required]),
    accusedAge:          new FormControl('',   [Validators.required]),
    accusedGender:       new FormControl(null, [Validators.required]),
    accusedStatus:       new FormControl(null, [Validators.required]),
    accusedRemark:       new FormControl('',   [Validators.required]),
    accusedType:         new FormControl(1,    [Validators.required]),
    accusedDepartment:   new FormControl(''),
    accusedDesignation:  new FormControl(''),
    accusedEmployeeId:   new FormControl(''),
    accusedMpMla:        new FormControl(null),
    constituencyDetails: new FormControl(''),
    isSanctionRequired:  new FormControl(false),
  });

  victimWitnessForm: FormGroup = new FormGroup({
    victimWitnessName:    new FormControl('',   [Validators.required]),
    victimWitnessAddress: new FormControl('',   [Validators.required]),
    victimWitnessAge:     new FormControl('',   [Validators.required]),
    victimWitnessGender:  new FormControl(null, [Validators.required]),
    victimWitnessStatus:  new FormControl(null, [Validators.required]),
    victimWitnessRemark:  new FormControl('',   [Validators.required]),
    isVictim:             new FormControl(1),
  });

  witnessAttendanceForm: FormGroup = new FormGroup({
    witnessesPresentInCourt:        new FormControl('', [Validators.required]),
    witnessesExamined:              new FormControl('', [Validators.required]),
    examinedInPerson:               new FormControl('', [Validators.required]),
    examinedViaVc:                  new FormControl('', [Validators.required]),
    witnessesNotExaminedSameDate:   new FormControl('', [Validators.required]),
    witnessesBoundDown:             new FormControl('', [Validators.required]),
    specialRemarks:                 new FormControl('', [Validators.required]),
    witnessAttendanceDate:          new FormControl(null, [Validators.required]),
    witnessesShiftedToOtherDate:    new FormControl('', [Validators.required]),
  });

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.getFirStatusDropdown();
    this.getAccusedList();
    this.getVictimWitnessList();
    this.getWitnessAttendanceList();
    if (this.caseData) this._bindCaseData(this.caseData);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['caseData']?.currentValue) this._bindCaseData(changes['caseData'].currentValue);
    if (changes['caseId']?.currentValue) this.getWitnessAttendanceList();
    if (changes['cctnsData']?.currentValue) this._patchFromCctns(changes['cctnsData'].currentValue);
  }

  // ===================== DATA BINDING =====================
  private _bindCaseData(data: any): void {
    if (!data) return;
    this.isReadonly = true;

    // Pre-select accused type from saved data
    if (data.IsAccusedType) {
      this.accusedForm.patchValue({ accusedType: data.IsAccusedType });
    }

    // Keep accused section readonly, but allow Victim/Witness section to remain editable.
    this.accusedForm.disable();
    this.victimWitnessForm.enable();

    this.witnessAttendanceForm.patchValue({
      witnessesPresentInCourt:      data?.WitnessesAppearedInCourt ?? '',
      witnessesExamined:            data?.WitnessesExamined ?? '',
      examinedInPerson:             data?.ExaminedInPerson ?? '',
      examinedViaVc:                data?.ExaminedViaVC ?? '',
      witnessesNotExaminedSameDate: data?.WitnessesNotExaminedHearingDate ?? '',
      witnessesBoundDown:           data?.WitnessesRestrained ?? '',
      specialRemarks:               data?.ReasonsNonRecordingStatements ?? '',
      witnessAttendanceDate:        this._safeDate(data?.WitnessAttendanceDate),
      witnessesShiftedToOtherDate:  data?.WitnessesNotExaminedHearingDateRestrained ?? '',
    });
  }

  // ===================== CCTNS PREVIEW DATA (grids only) =====================
  private _patchFromCctns(data: any): void {
    if (!data) return;

    if (data.accusedDetails?.length) {
      this.cctnsAccusedList = data.accusedDetails.map((a: any) => ({
        fullName:         a.fullName?.trim()     || '—',
        permanentAddress: a.permanentAddress     || '—',
        policeStation:    a.policeStation        || '—',
        district:         a.district            || '—',
        age:              a.age                 || '—',
        gender:           a.gender              || '—',
        status:           a.status              || '—',
        isGovtEmployee:   a.isGovernmentEmployee || 'False',
        _raw_name:        a.fullName?.trim()     || '',
        _raw_address:     a.permanentAddress     || '',
        _raw_age:         a.age ? String(a.age)  : '',
        _raw_gender:      this._mapGender(a.gender),
        _raw_isGovt:      a.isGovernmentEmployee === 'True' || a.isGovernmentEmployee === true,
      }));
    }

    if (data.victimDetails?.length) {
      this.cctnsVictimList = data.victimDetails.map((v: any) => ({
        fullName:         v.fullName?.trim()  || '—',
        contactNumber:    v.contactNumber     || '—',
        permanentAddress: v.permanentAddress  || '—',
        policeStation:    v.policeStation     || '—',
        district:         v.district         || '—',
        state:            v.state            || '—',
        _raw_name:        v.fullName?.trim()  || '',
        _raw_address:     v.permanentAddress  || '',
        _raw_contact:     v.contactNumber     || '',
      }));
    }
  }

  private _mapGender(gender: string | undefined): string | null {
    if (!gender) return null;
    const g = gender.toLowerCase();
    if (g === 'male')   return '1';
    if (g === 'female') return '2';
    return '3';
  }

  private _safeDate(value: any): any {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date;
  }

  private _formatDate(value: any): string | null {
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

  private _toNullableNumber(value: any): number | null {
    if (value === null || value === undefined || value === '') return null;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private _getWitnessAttendanceId(row: any): number {
    return Number(
      row?.WitnessAttendanceId ??
      row?.witnessAttendanceId ??
      row?.returnID ??
      row?.ReturnID ??
      row?.id ??
      row?.Id ??
      0
    );
  }

  // ===================== CCTNS GRID EDIT → FILL FORM =====================
  editCctnsAccused(item: any): void {
    if (this.isReadonly) return;
    this.accusedForm.patchValue({
      accusedName:    item._raw_name    || '',
      accusedAddress: item._raw_address || '',
      accusedAge:     item._raw_age     || '',
      accusedGender:  item._raw_gender,
      accusedType:    item._raw_isGovt ? 2 : 1,
    });
    if (item._raw_isGovt) this.onAccusedTypeChange();
  }

  editCctnsVictim(item: any): void {
    this.showVictimEntryForm = true;
    this.victimWitnessForm.patchValue({
      victimWitnessName:    item._raw_name    || '',
      victimWitnessAddress: item._raw_address || '',
      isVictim: 1,
    });
  }

  // ===================== ACCUSED TYPE =====================
  onAccusedTypeChange(): void {
    if (this.isReadonly) return;
    const type = this.accusedForm.get('accusedType')?.value;
    this._clearGovtFields(); this._clearMpMlaFields();
    this.showConstituencyDetails = false;
    this.sanctionFile = null;
    if (this.sanctionPreviewUrl) { URL.revokeObjectURL(this.sanctionPreviewUrl); this.sanctionPreviewUrl = null; }
    if (type === 2) { this._setRequired('accusedDepartment'); this._setRequired('accusedDesignation'); this._setRequired('accusedEmployeeId'); this.accusedForm.get('isSanctionRequired')?.setValue(false); }
    if (type === 3) { this._setRequired('accusedMpMla'); this.accusedForm.get('isSanctionRequired')?.setValue(false); }
  }

  onMpMlaChange(): void {
    if (this.isReadonly) return;
    const val = String(this.accusedForm.get('accusedMpMla')?.value ?? '');
    this.showConstituencyDetails = ['2','3','4','5'].includes(val);
    if (this.showConstituencyDetails) this._setRequired('constituencyDetails');
    else this._clearField('constituencyDetails', '');
  }

  onSanctionFileChange(event: any): void {
    if (this.isReadonly) return;
    const file: File = event.target.files[0];
    if (!file) return;
    if (this.sanctionPreviewUrl) { URL.revokeObjectURL(this.sanctionPreviewUrl); this.sanctionPreviewUrl = null; }
    if (!['application/pdf'].includes(file.type)) { this.sanctionFile = { file, error: 'Only PDF files are allowed' }; return; }
    if (file.size > 5 * 1024 * 1024)              { this.sanctionFile = { file, error: 'File size must be less than 5MB' }; return; }
    this.sanctionFile = { file };
    this.sanctionPreviewUrl = URL.createObjectURL(file);
  }

  previewSanctionFile(): void { if (this.sanctionPreviewUrl) window.open(this.sanctionPreviewUrl, '_blank'); }

  removeSanctionFile(): void {
    if (this.isReadonly) return;
    if (this.sanctionPreviewUrl) { URL.revokeObjectURL(this.sanctionPreviewUrl); this.sanctionPreviewUrl = null; }
    this.sanctionFile = null;
  }

  private _setRequired(name: string): void { const c = this.accusedForm.get(name); c?.setValidators([Validators.required]); c?.updateValueAndValidity(); }
  private _clearField(name: string, resetVal: any = null): void { const c = this.accusedForm.get(name); c?.clearValidators(); c?.setValue(resetVal); c?.updateValueAndValidity(); }
  private _clearGovtFields(): void { this._clearField('accusedDepartment',''); this._clearField('accusedDesignation',''); this._clearField('accusedEmployeeId',''); }
  private _clearMpMlaFields(): void { this._clearField('accusedMpMla',null); this._clearField('constituencyDetails',''); this._clearField('isSanctionRequired',false); }

  compareWithFunc(a: any, b: any): boolean { return a?.['value'] ? a['value'] == b : false; }
  getMpMlaLabel(value: any): string { if (!value) return '—'; return this.mpMlaDropdown.find(x => x.value == String(value))?.text ?? '—'; }
  getAccusedTypeLabel(type: number): string { const map: Record<number,string> = {1:'Accused',2:'Govt. Accused',3:'MP / MLA'}; return map[type] ?? '—'; }

  getFirStatusDropdown(): void {
    this.api.get(this.url.getFirStatusDropdown()).subscribe({ next: (res: any) => { this.statusDropdown = res.data; }, error: (err: Error) => { throw new Error(err?.message); } });
  }

  // ===================== ACCUSED CRUD =====================
  addAccused(): void {
    if (this.isReadonly) return;
    if (!this.accusedForm.valid) { this.accusedForm.markAllAsTouched(); this.notify.showNotification('info', constants.ALL_MANDATE); return; }
    const f = this.accusedForm.value;
    if (f.isSanctionRequired) {
      if (!this.sanctionFile?.file) { this.notify.showNotification('info', 'Please upload the Sanction Document'); return; }
      if (this.sanctionFile?.error) { this.notify.showNotification('error', this.sanctionFile.error); return; }
    }
    const formData = new FormData();
    formData.append('accusedId',           String(this.accusedEditId || 0));
    formData.append('accusedGroupNo',      String(this.caseId));
    formData.append('accuseName',          f.accusedName        || '');
    formData.append('fatherName',          '');
    formData.append('gender',              String(f.accusedGender || 0));
    formData.append('address',             f.accusedAddress     || '');
    formData.append('mobileNo',            f.mobileNo           || '');
    formData.append('uidNo',               f.uidNo              || '');
    formData.append('districtId',          '0');
    formData.append('thanaId',             '0');
    formData.append('firStatusId',         String(f.accusedStatus  || 0));
    formData.append('remark',              f.accusedRemark      || '');
    formData.append('accusedType',         String(f.accusedType));
    formData.append('department',          f.accusedDepartment  || '');
    formData.append('designation',         f.accusedDesignation || '');
    formData.append('employeeId',          f.accusedEmployeeId  || '');
    formData.append('mpMlaType',           String(Number(f.accusedMpMla) || 0));
    formData.append('constituencyDetails', String(f.constituencyDetails  || ''));
    formData.append('isSanctionRequired',  String(f.isSanctionRequired ?? false));
    if (f.isSanctionRequired && this.sanctionFile?.file) formData.append('sanctionDoc', this.sanctionFile.file, this.sanctionFile.file.name);
    this.api.post(this.url.addEditCaseAccused(), formData).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.notify.showNotification('success', res.message); this.accusedEditId = null; this.showConstituencyDetails = false; this.sanctionFile = null;
          if (this.sanctionPreviewUrl) { URL.revokeObjectURL(this.sanctionPreviewUrl); this.sanctionPreviewUrl = null; }
          this.accusedForm.reset({ accusedType: 1, isSanctionRequired: false }); this._clearGovtFields(); this._clearMpMlaFields(); this.getAccusedList();
        } else { this.notify.showNotification('error', res.message); }
      },
      error: () => { this.notify.showNotification('error', constants.apiError); }
    });
  }

  editAccused(e: any): void {
    if (this.isReadonly) return;
    const type: number = e?.AccusedType ?? 1;
    this.accusedForm.patchValue({ accusedName: e?.AccuseName||'', accusedAddress: e?.Address||'', accusedAge: e?.Age||'', accusedGender: e?.Gender ? String(e.Gender) : null, accusedStatus: e?.FIRStatusId||null, accusedRemark: e?.Remarks||'', accusedType: type, accusedDepartment: e?.Department||'', accusedDesignation: e?.Designation||'', accusedEmployeeId: e?.EmployeeId||'', accusedMpMla: e?.MpMlaType ? String(e.MpMlaType) : null, constituencyDetails: e?.ConstituencyDetails||'', isSanctionRequired: e?.IsSanctionRequired ?? false });
    this.accusedEditId = e?.AccusedId; this.sanctionFile = null;
    if (this.sanctionPreviewUrl) { URL.revokeObjectURL(this.sanctionPreviewUrl); this.sanctionPreviewUrl = null; }
    this._clearGovtFields(); this._clearMpMlaFields();
    if (type === 2) { this._setRequired('accusedDepartment'); this._setRequired('accusedDesignation'); this._setRequired('accusedEmployeeId'); }
    if (type === 3) { this._setRequired('accusedMpMla'); const mpVal = e?.MpMlaType ? String(e.MpMlaType) : ''; this.showConstituencyDetails = ['2','3','4','5'].includes(mpVal); if (this.showConstituencyDetails) this._setRequired('constituencyDetails'); }
  }

  getAccusedList(): void { if (!this.caseId) return; this.api.get(this.url.getCaseAccusedList(this.caseId)).subscribe({ next: (res: any) => { if (res.status) this.accusedList = res.data; }, error: (err: Error) => { throw new Error(err?.message); } }); }
  removeAccused(id: number): void { if (this.isReadonly || !id) return; this.api.post(this.url.deleteCaseAccused(id), {}).subscribe({ next: (res: any) => { if (res.status) { this.notify.showNotification('delete', res.message); this.getAccusedList(); } else { this.notify.showNotification('error', res.message); } }, error: (err: Error) => { this.notify.showNotification('error', constants.apiError); throw new Error(err?.message); } }); }

  // ===================== VICTIM/WITNESS CRUD =====================
  addVictimWitness(): void {
    if (!this.victimWitnessForm.valid) { this.victimWitnessForm.markAllAsTouched(); this.notify.showNotification('info', constants.ALL_MANDATE); return; }
    if (!this.caseId) { this.notify.showNotification('error', constants.apiError); return; }
    const f = this.victimWitnessForm.value;
    const reqParams = { id: this.victimWitnessEditId || 0, isVictimWitness: f.isVictim, groupNo: this.caseId, name: f.victimWitnessName||'', fatherName: '', gender: f.victimWitnessGender||0, address: f.victimWitnessAddress||'', mobileNo: '', uidNo: '', districtId: 0, thanaId: 0, status: f.victimWitnessStatus||0 };
    this.api.post(this.url.addEditCaseVictimWitness(), reqParams).subscribe({ next: (res: any) => { if (res.status) { this.notify.showNotification('success', res.message); this.showVictimEntryForm = true; this.showVictimEditableGrid = true; this.victimWitnessEditId = null; this.victimWitnessForm.reset(); this.victimWitnessForm.controls['isVictim'].setValue(1); this.getVictimWitnessList(); } else { this.notify.showNotification('error', res.message); } }, error: (err: Error) => { this.notify.showNotification('error', constants.apiError); throw new Error(err?.message); } });
  }

  editVictimWitness(e: any): void { this.showVictimEntryForm = true; this.showVictimEditableGrid = true; this.victimWitnessForm.patchValue({ victimWitnessName: e?.Name||'', victimWitnessAddress: e?.Address||'', victimWitnessAge: e?.Age||'', victimWitnessGender: e?.Gender ? String(e.Gender) : null, victimWitnessStatus: e?.Status||null, victimWitnessRemark: e?.Remark||'', isVictim: e?.isVictimWitness||2 }); this.victimWitnessEditId = e?.Id; }
  getVictimWitnessList(): void {
    if (!this.caseId) return;
    this.api.get(this.url.getCaseVictimWitnessList(this.caseId)).subscribe({
      next: (res: any) => {
        if (!res.status) return;
        this.victimWitnessList = res.data ?? [];

        if (!this.hasCapturedInitialVictimWitnessList) {
          this.readonlyVictimWitnessList = [...this.victimWitnessList];
          this.initialVictimWitnessIds = this.victimWitnessList
            .map((item: any) => Number(item?.Id))
            .filter((id: number) => !!id);
          this.hasCapturedInitialVictimWitnessList = true;
        }

        this.editableVictimWitnessList = this.victimWitnessList.filter((item: any) => {
          const id = Number(item?.Id);
          return !this.initialVictimWitnessIds.includes(id);
        });
      },
      error: (err: Error) => {
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  removeVictimWitness(id: number): void {
    this.api.post(this.url.deleteCaseVictimWitness(id), {}).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.notify.showNotification('delete', res.message);
          this.editableVictimWitnessList = this.editableVictimWitnessList.filter((item: any) => item?.Id !== id);
          this.showVictimEditableGrid = this.editableVictimWitnessList.length > 0;
          this.getVictimWitnessList();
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

  toggleVictimEntryForm(): void {
    this.showVictimEntryForm = !this.showVictimEntryForm;
  }

  buildWitnessAttendancePayload(): any | null {
    if (!this.witnessAttendanceForm.valid) {
      this.witnessAttendanceForm.markAllAsTouched();
      this.notify.showNotification('info', constants.ALL_MANDATE);
      return null;
    }

    const formValue = this.witnessAttendanceForm.getRawValue();

    return {
      id: this.witnessAttendanceEditId || 0,
      DierRegId: this.caseData?.DirRegId ?? this.caseId ?? 0,
      DierNo: this.caseData?.DierNo ?? '',
      FIRNo: this.caseData?.FIRNo ?? '',
      FIRYear: this._toNullableNumber(this.caseData?.FIRYear),
      FIRDt: this._formatDate(this.caseData?.FIRDt),
      WitnessAttendanceDate: this._formatDate(formValue.witnessAttendanceDate),
      WitnessesAppearedInCourt: this._toNullableNumber(formValue.witnessesPresentInCourt),
      WitnessesExamined: this._toNullableNumber(formValue.witnessesExamined),
      ExaminedInPerson: this._toNullableNumber(formValue.examinedInPerson),
      ExaminedViaVC: this._toNullableNumber(formValue.examinedViaVc),
      WitnessesNotExaminedHearingDate: this._toNullableNumber(formValue.witnessesNotExaminedSameDate),
      WitnessesRestrained: this._toNullableNumber(formValue.witnessesBoundDown),
      WitnessesNotExaminedHearingDateRestrained: this._toNullableNumber(formValue.witnessesShiftedToOtherDate),
      ReasonsNonRecordingStatements: formValue.specialRemarks?.trim() || '',
    };
  }

  getWitnessAttendanceList(): void {
    const DierRegId = this.caseData?.DirRegId ?? this.caseId ?? 0;
    if (!DierRegId) return;

    this.api.get(this.url.GetWitnessesAttendance(), { DierRegId: DierRegId }).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.witnessAttendanceList = res?.data ?? [];
        } else {
          this.witnessAttendanceList = [];
        }
      },
      error: (err: Error) => {
        this.witnessAttendanceList = [];
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  editWitnessAttendance(row: any): void {
    if (!row) return;

    this.witnessAttendanceEditId = this._getWitnessAttendanceId(row);
    this.witnessAttendanceForm.patchValue({
      witnessesPresentInCourt: row?.WitnessesAppearedInCourt ?? '',
      witnessesExamined: row?.WitnessesExamined ?? '',
      examinedInPerson: row?.ExaminedInPerson ?? '',
      examinedViaVc: row?.ExaminedViaVC ?? '',
      witnessesNotExaminedSameDate: row?.WitnessesNotExaminedHearingDate ?? '',
      witnessesBoundDown: row?.WitnessesRestrained ?? '',
      specialRemarks: row?.ReasonsNonRecordingStatements ?? '',
      witnessAttendanceDate: this._safeDate(row?.WitnessAttendanceDate),
      witnessesShiftedToOtherDate: row?.WitnessesNotExaminedHearingDateRestrained ?? '',
    });
  }

  deleteWitnessAttendance(row: any): void {
    const id = this._getWitnessAttendanceId(row);
    if (!id) {
      this.notify.showNotification('error', 'Witness attendance id not found');
      return;
    }

    this.api.post(this.url.DeleteWitnessAttendances(id), {}).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('delete', res?.message);
          if (this.witnessAttendanceEditId === id) {
            this.witnessAttendanceEditId = 0;
            this.witnessAttendanceForm.reset();
          }
          this.getWitnessAttendanceList();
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

  submitCaseForm(): void {
    const payload = this.buildWitnessAttendancePayload();
    if (!payload) return;

    this.isWitnessAttendanceLoading = true;
    this.api.post(this.url.AddEditWitnessAttendances(), payload).subscribe({
      next: (res: any) => {
        this.isWitnessAttendanceLoading = false;
        if (res.status) {
          const successMessage = res?.dierNoGenrated
            ? `${res.message}, Dier Registration Number : ${res.dierNoGenrated}`
            : (res?.message || 'Witness attendance saved successfully');

          this.notify.showNotification('success', successMessage);
          setTimeout(() => {
            window.location.href = '/PcmsAngular/case/witness-entry';
          }, 1200);
        } else {
          this.notify.showNotification('error', res?.message || constants.apiError);
        }
      },
      error: (err: Error) => {
        this.isWitnessAttendanceLoading = false;
        this.notify.showNotification('error', constants.apiError);
        throw new Error(err?.message);
      }
    });
  }

  regCaseParties(): void {
    if (!this.caseId) { this.notify.showNotification('error', constants.apiError); return; }
    this.api.post(this.url.regCaseParties(), { dirRegId: this.caseId, steps: 3, isAccusedType: this.accusedForm.value.accusedType, accusedGroupNo: this.caseId, victimWitnessGroupNo: this.caseId })
    .subscribe({ next: (res: any) => { if (res.status) 
      { this.notify.showNotification('success', res.message); this.caseParty.emit(true); } },
       error: (err: Error) => { this.notify.showNotification('error', constants.apiError); throw new Error(err?.message); } });
  }


  ///id
}
