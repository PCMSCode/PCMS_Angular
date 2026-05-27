import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApiService } from '../../../shared/services/api.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { UrlService } from '../../../shared/services/url.service';
import { DropdownListInterface } from '../../../shared/model/shared.model';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationPopUpComponent } from '../../../shared/components/confirmation-pop-up/confirmation-pop-up.component';
import constants from '../../../shared/utils/constants';

// ─── File upload types ────────────────────────────────────────────────────────
enum FileType {
  orderPdfFile = 1
}

interface UploadFile {
  file: File;
  error?: string;
  name?: string;
}

// ─── Interface for read-only mapping table rows ───────────────────────────────
interface MappingTableRow {
  designationName: string;
  roleName: string;
  userName: string;
  ssoId: string;
}

@Component({
  selector: 'app-new-user-mapping-admin',
  standalone: true,
  imports: [CommonModule, NgSelectModule, ReactiveFormsModule, FormsModule],
  templateUrl: './new-user-mapping-admin.component.html',
  styleUrl: './new-user-mapping-admin.component.css'
})
export class NewUserMappingAdminComponent implements OnInit {
  private readonly api    = inject(ApiService);
  private readonly url    = inject(UrlService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  dialog                  = inject(MatDialog);

  // ===================== STATE =====================
  ssoId             = '';
  isEditMode        = false;
  isSaving          = false;
  isFetchingUser    = false;
  userLookupMessage = '';
  editingRecord: any | null = null;

  // ── showAdditionalChargeSection: true only when "Additional Charge" button clicked ──
  showAdditionalChargeSection = false;

  // ── File upload state ──
  fileType      = FileType;
  files: Partial<Record<FileType, UploadFile>> = {};
  previewUrlMap: Partial<Record<FileType, string>> = {};

  // ===================== READ-ONLY MAPPING TABLE DATA =====================
  mappingTableData: MappingTableRow[] = [];
  isFetchingMappingList = false;

  // ===================== DROPDOWNS =====================
  officeDropdown:      DropdownListInterface[] = [];
  divisionDropdown:    DropdownListInterface[] = [];
  districtDropdown:    DropdownListInterface[] = [];
  levelDropdown:       DropdownListInterface[] = [];
  roleDropdown:        DropdownListInterface[] = [];
  designationDropdown: DropdownListInterface[] = [];
  courtDropdown:       DropdownListInterface[] = [];

  ssoDetails: any = null;

  // ===================== FORM =====================
  roleMappingForm: FormGroup = new FormGroup({
    role:          new FormControl(null, [Validators.required]),
    designation:   new FormControl(null, [Validators.required]),
    division:      new FormControl(null, [Validators.required]),
    district:      new FormControl(null, [Validators.required]),
    office:        new FormControl(null, [Validators.required]),
    court:         new FormControl(null, [Validators.required]),
    // ── Additional Charge fields ──
    isAdditional:  new FormControl('no'),
    orderNumber:   new FormControl(null),
    orderFromDate: new FormControl(null),
    orderToDate:   new FormControl(null),
  });

  // ===================== COMPUTED GETTERS =====================
  get selectedRoleId(): number {
    return Number(this.roleMappingForm.value.role || 0);
  }

  get showDesignationField(): boolean {
    return this.selectedRoleId > 0;
  }

  get showDivisionField(): boolean {
    return this.selectedRoleId > 0 && ![1, 2].includes(this.selectedRoleId);
  }

  get showDistrictField(): boolean {
    return this.selectedRoleId > 0 && ![1, 2, 3].includes(this.selectedRoleId);
  }

  get showOfficeField(): boolean {
    return this.selectedRoleId > 0 && ![1, 2, 3].includes(this.selectedRoleId);
  }

  get showCourtField(): boolean {
    return this.selectedRoleId > 0 && ![1, 2, 3, 4].includes(this.selectedRoleId);
  }

  get isAdditionalCharge(): boolean {
    return this.roleMappingForm.value.isAdditional === 'yes';
  }


  get isSubmitDisabled(): boolean {
    if (this.isSaving || !this.roleMappingForm.valid) return true;
    if (this.isAdditionalCharge) {
      if (!this.files[this.fileType.orderPdfFile]?.file) return true;
      if (this.files[this.fileType.orderPdfFile]?.error) return true;
    }
    return false;
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.roleMappingForm.get(controlName);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.isEditMode    = !!history.state?.isEditMode;
    this.editingRecord = history.state?.userMapping || null;

    this.getRolesDropdown();
    this.getDivisionDropdown();
    this.getLevelDropdown();
    this.applyRoleBasedValidation();

    this.roleMappingForm.controls['isAdditional'].valueChanges.subscribe(() => {
      this.applyAdditionalChargeValidation();
    });

    if (this.isEditMode && this.editingRecord) {
      this.populateEditData(this.editingRecord);
    }
  }

  // ===================== PRIVATE HELPERS =====================
  private getRecordValue(record: any, ...keys: string[]): any {
    if (!record) return null;
    for (const key of keys) {
      if (record?.[key] !== undefined) return record[key];
    }
    const recordKeys = Object.keys(record);
    const caseInsensitiveKeyMap = new Map<string, string>();
    for (const recordKey of recordKeys) {
      caseInsensitiveKeyMap.set(recordKey.toLowerCase(), recordKey);
    }
    for (const key of keys) {
      const matchedKey = caseInsensitiveKeyMap.get(key.toLowerCase());
      if (matchedKey && record?.[matchedKey] !== undefined) {
        return record[matchedKey];
      }
    }
    return null;
  }

  private normalizeDropdownValues(list: DropdownListInterface[] | any[]): DropdownListInterface[] {
    if (!Array.isArray(list)) return [];
    return list.map((item: any) => ({
      ...item,
      value: item?.value === null || item?.value === undefined
        ? item?.value
        : String(item.value)
    }));
  }

  private toSelectValue(id: any): string | null {
    if (id === null || id === undefined) return null;
    const numeric = Number(id);
    if (!numeric) return null;
    return String(numeric);
  }

  private getFileName(fullPath: string): string {
    if (!fullPath) return '';
    return fullPath.split('/').pop() || '';
  }

  // ===================== POPULATE EDIT DATA =====================
  private toDateInputValue(raw: any): string | null {
    if (raw === null || raw === undefined || raw === '') return null;
    const s = String(raw).trim();
    // Already in yyyy-MM-dd
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    // dd-MM-yyyy -> yyyy-MM-dd
    const dmY = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (dmY) return `${dmY[3]}-${dmY[2]}-${dmY[1]}`;
    // dd/MM/yyyy -> yyyy-MM-dd
    const dMYSlash = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (dMYSlash) return `${dMYSlash[3]}-${dMYSlash[2]}-${dMYSlash[1]}`;
    // ISO date-time
    const iso = s.match(/^(\d{4}-\d{2}-\d{2})T/);
    if (iso) return iso[1];
    return s;
  }

  populateEditData(record: any): void {
    this.ssoId = String(this.getRecordValue(record, 'RSSOID', 'Rssoid', 'rssoid') || '');
    this.ssoDetails = {
      displayName:  this.getRecordValue(record, 'RUserName', 'rUserName') || '',
      designation:  this.getRecordValue(record, 'RDesignationName', 'rDesignationName')
                    || this.getRecordValue(record, 'DesignationName', 'designationName') || '',
      department:   this.getRecordValue(record, 'RDepartmentName', 'rDepartmentName') || '',
      dateOfBirth:  this.getRecordValue(record, 'Rdob', 'rdob', 'DOB', 'dob', 'DateOfBirth', 'dateOfBirth') || '',
      mailOfficial: this.getRecordValue(record, 'ROfficialMail', 'rOfficialMail', 'OfficialMail', 'officialMail') || '',
      mobile:       this.getRecordValue(record, 'RMobile', 'rMobile', 'Mobile', 'mobile') || '',
      aadhaarId:    this.getRecordValue(record, 'UUVIDNo', 'uuvidNo', 'UUVID', 'uuvid', 'RAadhaarId', 'rAadhaarId', 'AadhaarId', 'aadhaarId') || ''
    };

    // Edit mode: populate the existing mapping list as well (to enable Additional Charge flow)
    if (this.ssoId) {
      this.getMapReqMappingListbySSOID(this.ssoId);
    }

    const roleId        = this.toSelectValue(this.getRecordValue(record, 'RoleId', 'roleId'));
    const divisionId    = this.toSelectValue(this.getRecordValue(record, 'DivisionId', 'divisionId'));
    const districtId    = this.toSelectValue(this.getRecordValue(record, 'DistrictId', 'districtId'));
    const officeId      = this.toSelectValue(this.getRecordValue(record, 'OfficeId', 'officeId'));
    const designationId = this.toSelectValue(this.getRecordValue(record, 'RDesignationId', 'DesignationId', 'designationId'));
    const courtId       = this.toSelectValue(this.getRecordValue(record, 'CourtId', 'courtId'));

    // In edit mode API may return either old keys (IsAdditional/OrderNumber...)
    // or new additional-charge keys (IsAdditionalCharge/AdditionalChargeOrderNo...)
    const isAddRaw = this.getRecordValue(
      record,
      'IsAdditionalCharge',
      'isAdditionalCharge',
      'IsAdditional',
      'isAdditional'
    );
    const normalizedIsAdd = String(isAddRaw ?? '').trim().toLowerCase();
    const isAdditional =
      (isAddRaw === true || isAddRaw === 1 || normalizedIsAdd === '1' || normalizedIsAdd === 'true' || normalizedIsAdd === 'yes')
      ? 'yes'
      : 'no';

    const orderNumber =
      this.getRecordValue(record, 'AdditionalChargeOrderNo', 'additionalChargeOrderNo', 'OrderNumber', 'orderNumber') || null;
    const orderFromDateRaw =
      this.getRecordValue(record, 'AdditionalChargeOrderFromDate', 'additionalChargeOrderFromDate', 'OrderFromDate', 'orderFromDate') || null;
    const orderToDateRaw =
      this.getRecordValue(record, 'AdditionalChargeOrderToDate', 'additionalChargeOrderToDate', 'OrderToDate', 'orderToDate') || null;

    const orderFromDate = this.toDateInputValue(orderFromDateRaw);
    const orderToDate = this.toDateInputValue(orderToDateRaw);

    // ── If edit record has additional charge, show the section ──
    if (isAdditional === 'yes') {
      this.showAdditionalChargeSection = true;
    }

    // ── Restore existing PDF file reference for edit mode ──
    const existingPdf = this.getRecordValue(record, 'AdditionalChargeOrderDocument', 'additionalChargeOrderDocument');
    if (existingPdf) {
      const fileName = this.getFileName(existingPdf);
      const f = new File([], fileName, { type: 'application/pdf' });
      this.files[FileType.orderPdfFile] = { file: f, name: fileName };
      this.previewUrlMap[FileType.orderPdfFile] = existingPdf;
    }

    this.roleMappingForm.patchValue({ role: roleId });
    this.onRoleChange(designationId);

    this.roleMappingForm.patchValue({
      division:      divisionId,
      isAdditional,
      orderNumber,
      orderFromDate,
      orderToDate,
    });

    this.getDistrictDropdown(districtId, officeId, courtId);
    this.applyAdditionalChargeValidation();
  }

  // ===================== SSO LOOKUP =====================
  onSsoIdChange(value: string): void {
    this.ssoId = (value || '').trim().toUpperCase();
    this.userLookupMessage = '';
    this.ssoDetails = null;
  }

  lookupUserBySsoId(): void {
    if (!this.ssoId?.trim()) {
      this.userLookupMessage = 'Please enter SSO ID';
      this.notify.showNotification('error', this.userLookupMessage);
      return;
    }
    const trimmedSsoId = this.ssoId.trim();
    this.getUserDetailsFromSSO(trimmedSsoId);
    this.getMapReqMappingListbySSOID(trimmedSsoId);
  }

  getUserDetailsFromSSO(ssoId: string): void {
    this.isFetchingUser    = true;
    this.userLookupMessage = '';

    this.api.post(this.url.getUserDetailsFromSSO(), { ssoid: ssoId }).subscribe({
      next: (res: any) => {
        this.isFetchingUser = false;
        if (res.status && res.data?.length) {
          this.ssoDetails        = res.data[0];
          this.userLookupMessage = '';
        } else {
          this.ssoDetails        = null;
          this.userLookupMessage = 'Invalid SSO ID';
          this.notify.showNotification('error', this.userLookupMessage);
        }
      },
      error: (err: Error) => {
        this.isFetchingUser    = false;
        this.ssoDetails        = null;
        this.userLookupMessage = 'Invalid SSO ID';
        console.error(err);
        this.notify.showNotification('error', this.userLookupMessage);
      }
    });
  }

  // ===================== MAPPING LIST BY SSO ID =====================
  getMapReqMappingListbySSOID(ssoId: string): void {
    this.isFetchingMappingList = true;
    this.mappingTableData      = [];
    const payload = {
      ssoid:        ssoId,
      sortBy:       '',
      isSortByDesc: true,
      pageNo:       1,
      pageSize:     10
    };

    this.api.post(this.url.getMapReqMappingListbySSOID(), payload).subscribe({
      next: (res: any) => {
        this.isFetchingMappingList = false;
        const list = res?.data || res?.Data || [];
        this.mappingTableData = list.map((item: any) => ({
          designationName: item.DesignationName || item.designationName || '-',
          roleName:        item.RoleName        || item.roleName        || '-',
          userName:        item.RUserName       || item.rUserName       || item.UserName || item.userName || '-',
          ssoId:           item.RSSOID          || item.Rssoid          || item.rssoid   || item.SsoId   || ssoId,
        }));
      },
      error: (err: Error) => {
        this.isFetchingMappingList = false;
        this.mappingTableData      = [];
        console.error('getMapReqMappingListbySSOID error:', err);
      }
    });
  }

  // ===================== DROPDOWN LOADERS =====================
  getLevelDropdown(): void {
    this.api.get(this.url.getLevelAuthDropdown()).subscribe({
      next:  (res: any) => { this.levelDropdown = this.normalizeDropdownValues(res.data || []); },
      error: (err: Error) => { console.error(err); }
    });
  }

  getRolesDropdown(): void {
    this.api.get(this.url.getRoleAuthDropdown()).subscribe({
      next:  (res: any) => { this.roleDropdown = this.normalizeDropdownValues(res.data || []); },
      error: (err: Error) => { console.error(err); }
    });
  }

  getDivisionDropdown(): void {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next:  (res: any) => { this.divisionDropdown = this.normalizeDropdownValues(res.data || []); },
      error: (err: Error) => { console.error(err); }
    });
  }

  getDistrictDropdown(
    selectedDistrictId?: string | null,
    selectedOfficeId?:   string | null,
    selectedCourtId?:    string | null
  ): void {
    const divisionId = this.roleMappingForm.value.division;

    if (!divisionId) {
      this.districtDropdown = [];
      this.roleMappingForm.controls['district'].reset();
      this.getOfficeDropdown();
      return;
    }

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next: (res: any) => {
        this.districtDropdown = this.normalizeDropdownValues(res.data || []);
        this.roleMappingForm.patchValue({ district: selectedDistrictId || null });
        this.getOfficeDropdown(selectedOfficeId, selectedCourtId);
      },
      error: (err: Error) => { console.error(err); }
    });
  }

  getOfficeDropdown(
    selectedOfficeId?: string | null,
    selectedCourtId?:  string | null
  ): void {
    this.roleMappingForm.controls['office'].reset();
    this.roleMappingForm.controls['court'].reset();
    this.officeDropdown = [];
    this.courtDropdown  = [];

    if (!this.showOfficeField) return;

    const districtId = this.roleMappingForm.value.district;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next: (res: any) => {
        this.officeDropdown = this.normalizeDropdownValues(res.data || []);
        this.roleMappingForm.patchValue({ office: selectedOfficeId || null });
        this.getCourtDropdown(selectedCourtId);
      },
      error: (err: Error) => { console.error(err); }
    });
  }

  getDesignationDropdown(selectedDesignationId?: string | null): void {
    this.roleMappingForm.controls['designation'].reset();
    this.designationDropdown = [];
    this.applyRoleBasedValidation();

    const roleId = this.roleMappingForm.value.role;
    if (!roleId) return;

    this.api.get(this.url.getDesignationByRoleIdDropdown(), { RoleId: roleId }).subscribe({
      next: (res: any) => {
        this.designationDropdown = this.normalizeDropdownValues(res.data || []);

        if (selectedDesignationId) {
          const exists = this.designationDropdown.some(
            (item) => String(item?.value) === String(selectedDesignationId)
          );
          if (!exists) {
            const fallbackText =
              String(this.getRecordValue(
                this.editingRecord,
                'DesignationName', 'designationName',
                'RDesignationName', 'rDesignationName'
              ) || '').trim()
              || String(this.ssoDetails?.designation || '').trim()
              || 'Selected Designation';

            this.designationDropdown = [
              { text: fallbackText, value: String(selectedDesignationId) },
              ...this.designationDropdown
            ];
          }
        }
        this.roleMappingForm.patchValue({ designation: selectedDesignationId || null });
      },
      error: (err: Error) => { console.error(err); }
    });
  }

  getCourtDropdown(selectedCourtId?: string | null): void {
    this.roleMappingForm.controls['court'].reset();
    this.courtDropdown = [];

    if (!this.showCourtField) return;

    const officeId = this.roleMappingForm.value.office;
    if (!officeId) return;

    this.api.get(this.url.getCourtNamesByOfficeIdDropdown(), { OfficeId: officeId }).subscribe({
      next: (res: any) => {
        this.courtDropdown = this.normalizeDropdownValues(res.data || []);
        this.roleMappingForm.patchValue({ court: selectedCourtId || null });
      },
      error: (err: Error) => { console.error(err); }
    });
  }

  getDropdownText(list: DropdownListInterface[], value: any): string {
    if (value === null || value === undefined || value === '') return '-';
    return list.find((item) => String(item?.value) === String(value))?.text || '-';
  }

  // ===================== CHANGE EVENTS =====================
  onRoleChange(selectedDesignationId?: string | null): void {
    this.getDesignationDropdown(selectedDesignationId);
    this.applyRoleBasedValidation();
  }

  onDivisionChange(): void {
    this.roleMappingForm.controls['district'].reset();
    this.roleMappingForm.controls['office'].reset();
    this.roleMappingForm.controls['court'].reset();
    this.districtDropdown = [];
    this.officeDropdown   = [];
    this.courtDropdown    = [];
    this.getDistrictDropdown();
  }

  onDistrictChange(): void {
    this.getOfficeDropdown();
  }

  onOfficeChange(): void {
    this.getCourtDropdown();
  }

  // ===================== FILE UPLOAD =====================
  onFileChange(event: any, type: FileType): void {
    const file = event.target.files[0];
    if (!file) return;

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
      const normalized = String(previewUrl).trim();
      if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
        window.open(normalized, '_blank');
      } else {
        // Additional charge PDF is served from PcmsMaster
        window.open(`${this.url.getMasterFileUrl(normalized)}`, '_blank');
      }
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
      data: { msg: 'Are you sure you want to remove this file?' }
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) this.deleteFile(type);
    });
  }

  // ===================== ADDITIONAL CHARGE BUTTON =====================
  onAdditionalCharge(): void {
    // Show section and force 'yes' — user cannot go back to 'no' from here
    this.showAdditionalChargeSection = true;
    this.roleMappingForm.patchValue({ isAdditional: 'yes' });
    const mappingSection = document.querySelector('.mapping-details-anchor');
    if (mappingSection) {
      mappingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // ===================== VALIDATION =====================
  applyRoleBasedValidation(): void {
    const roleId             = this.selectedRoleId;
    const designationControl = this.roleMappingForm.controls['designation'];
    const divisionControl    = this.roleMappingForm.controls['division'];
    const districtControl    = this.roleMappingForm.controls['district'];
    const officeControl      = this.roleMappingForm.controls['office'];
    const courtControl       = this.roleMappingForm.controls['court'];

    designationControl.clearValidators();
    divisionControl.clearValidators();
    districtControl.clearValidators();
    officeControl.clearValidators();
    courtControl.clearValidators();

    if (!roleId) {
      designationControl.reset();
      divisionControl.reset();
      districtControl.reset();
      officeControl.reset();
      courtControl.reset();
      this.designationDropdown = [];
      this.districtDropdown    = [];
      this.officeDropdown      = [];
      this.courtDropdown       = [];

    } else if ([1, 2].includes(roleId)) {
      designationControl.setValidators([Validators.required]);
      divisionControl.reset();
      districtControl.reset();
      officeControl.reset();
      courtControl.reset();
      this.districtDropdown = [];
      this.officeDropdown   = [];
      this.courtDropdown    = [];

    } else if (roleId === 3) {
      designationControl.setValidators([Validators.required]);
      divisionControl.setValidators([Validators.required]);
      districtControl.reset();
      officeControl.reset();
      courtControl.reset();
      this.districtDropdown = [];
      this.officeDropdown   = [];
      this.courtDropdown    = [];

    } else if (roleId === 4) {
      designationControl.setValidators([Validators.required]);
      divisionControl.setValidators([Validators.required]);
      districtControl.setValidators([Validators.required]);
      officeControl.setValidators([Validators.required]);
      courtControl.reset();
      this.courtDropdown = [];

    } else {
      designationControl.setValidators([Validators.required]);
      divisionControl.setValidators([Validators.required]);
      districtControl.setValidators([Validators.required]);
      officeControl.setValidators([Validators.required]);
      courtControl.setValidators([Validators.required]);
    }

    designationControl.updateValueAndValidity();
    divisionControl.updateValueAndValidity();
    districtControl.updateValueAndValidity();
    officeControl.updateValueAndValidity();
    courtControl.updateValueAndValidity();

    this.applyAdditionalChargeValidation();
  }

  private applyAdditionalChargeValidation(): void {
    const orderNumberCtrl   = this.roleMappingForm.controls['orderNumber'];
    const orderFromDateCtrl = this.roleMappingForm.controls['orderFromDate'];
    const orderToDateCtrl   = this.roleMappingForm.controls['orderToDate'];

    if (this.isAdditionalCharge) {
      orderNumberCtrl.setValidators([Validators.required]);
      orderFromDateCtrl.setValidators([Validators.required]);
      orderToDateCtrl.setValidators([Validators.required]);
    } else {
      orderNumberCtrl.clearValidators();
      orderFromDateCtrl.clearValidators();
      orderToDateCtrl.clearValidators();
      orderNumberCtrl.reset(null);
      orderFromDateCtrl.reset(null);
      orderToDateCtrl.reset(null);
      this.deleteFile(FileType.orderPdfFile);
    }

    orderNumberCtrl.updateValueAndValidity();
    orderFromDateCtrl.updateValueAndValidity();
    orderToDateCtrl.updateValueAndValidity();
  }

  // ===================== BUILD SANITIZED DATA =====================
  private getSanitizedMappingData(): {
    roleId:        number;
    designationId: number;
    divisionId:    number;
    districtId:    number;
    officeId:      number;
    courtId:       number;
    isAdditional:  boolean;
    orderNumber:   string | null;
    orderFromDate: string | null;
    orderToDate:   string | null;
  } {
    const formValue = this.roleMappingForm.getRawValue();

    // ── If section was never shown, always treat as 'no' ──
    const isAdditional = this.showAdditionalChargeSection
      ? formValue.isAdditional === 'yes'
      : false;

    return {
      roleId:        Number(formValue.role)        || 0,
      designationId: this.showDesignationField ? Number(formValue.designation) || 0 : 0,
      divisionId:    this.showDivisionField    ? Number(formValue.division)    || 0 : 0,
      districtId:    this.showDistrictField    ? Number(formValue.district)    || 0 : 0,
      officeId:      this.showOfficeField      ? Number(formValue.office)      || 0 : 0,
      courtId:       this.showCourtField       ? Number(formValue.court)       || 0 : 0,
      isAdditional,
      orderNumber:   isAdditional ? (formValue.orderNumber   || null) : null,
      orderFromDate: isAdditional ? (formValue.orderFromDate || null) : null,
      orderToDate:   isAdditional ? (formValue.orderToDate   || null) : null,
    };
  }

  private getSuccessMessage(message: string): string {
    if (!message) return 'Added Successfully';
    return message.split(';')[0]?.trim() || 'Added Successfully';
  }

  // ===================== SAVE =====================
  onSave(): void {

    // 1. SSO validation (skip in edit mode)
    if (!this.ssoDetails?.displayName && !this.isEditMode) {
      this.userLookupMessage = 'Please enter valid SSO ID';
      this.notify.showNotification('error', this.userLookupMessage);
      return;
    }

    // 2. Validate form
    if (!this.roleMappingForm.valid) {
      this.roleMappingForm.markAllAsTouched();
      return;
    }

    // 3. Validate file when isAdditional = 'yes'
    if (this.isAdditionalCharge) {
      if (!this.files[this.fileType.orderPdfFile]?.file) {
        this.notify.showNotification('error', 'Please upload order PDF scan copy.');
        return;
      }
      if (this.files[this.fileType.orderPdfFile]?.error) {
        this.notify.showNotification('error', constants.FileSizeExceeding);
        return;
      }
    }

    const mappingData = this.getSanitizedMappingData();
    const recordRId = Math.trunc(Number(this.getRecordValue(this.editingRecord, 'RId', 'rId') || 0) || 0);
    const recordReqUserId = Math.trunc(Number(this.getRecordValue(this.editingRecord, 'UserId', 'userId') || 0) || 0);
    const formData    = new FormData();

    // ── File ──
    formData.append('SelectFile', this.files[this.fileType.orderPdfFile]?.file ?? new Blob());

    // ── Tocken (top-level) ──
    formData.append('Tocken', this.api.token || localStorage.getItem('stoken') || '');

    formData.append('Data.RId', String(recordRId));
    formData.append('Data.ReqUserId', String(recordReqUserId));
    formData.append('Data.RSSOID', this.ssoId || this.getRecordValue(this.editingRecord, 'RSSOID', 'Rssoid', 'rssoid') || '');

    formData.append('Data.RUserName',
      this.ssoDetails?.displayName
      || this.getRecordValue(this.editingRecord, 'RUserName', 'rUserName') || '');    

    formData.append('Data.RDesignationId',   '0');
    formData.append('Data.RDesignationName',
      this.ssoDetails?.designation
      || this.getRecordValue(this.editingRecord, 'RDesignationName', 'rDesignationName') || '');

    formData.append('Data.RDepartmentId',   '0');
    formData.append('Data.RDepartmentName',
      this.ssoDetails?.department
      || this.getRecordValue(this.editingRecord, 'RDepartmentName', 'rDepartmentName') || '');

    formData.append('Data.RDOB',
      this.ssoDetails?.dateOfBirth
      || this.getRecordValue(this.editingRecord, 'Rdob', 'rdob') || '');

    formData.append('Data.RGender',
      this.ssoDetails?.gender
      || this.getRecordValue(this.editingRecord, 'RGender', 'rGender') || '');

    formData.append('Data.ROfficialMail',
      this.ssoDetails?.mailOfficial
      || this.getRecordValue(this.editingRecord, 'ROfficialMail', 'rOfficialMail') || '');

    formData.append('Data.RMobile',
      this.ssoDetails?.mobile
      || this.getRecordValue(this.editingRecord, 'RMobile', 'rMobile') || '');

    formData.append('Data.Contact', '');

    formData.append('Data.RAadhaarId',
      this.ssoDetails?.aadhaarId
      || this.getRecordValue(this.editingRecord, 'RAadhaarId', 'rAadhaarId') || '');

    formData.append('Data.RBhamashahId',       this.ssoDetails?.bhamashahId       || '');
    formData.append('Data.RBhamashahMemberId', this.ssoDetails?.bhamashahMemberId || '');
    formData.append('Data.RImage',             this.ssoDetails?.jpegPhoto          || '');

    // ── Role hierarchy ──
    formData.append('Data.LevelId',       '0');
    formData.append('Data.RoleId',        String(mappingData.roleId));
    formData.append('Data.DivisionId',    String(mappingData.divisionId));
    formData.append('Data.DistrictId',    String(mappingData.districtId));
    formData.append('Data.OfficeId',      String(mappingData.officeId));
    formData.append('Data.DesignationId', String(mappingData.designationId));
    formData.append('Data.CourtId',       String(mappingData.courtId));

    // ── Additional charge ──
    formData.append('Data.IsAdditionalCharge',            String(mappingData.isAdditional));
    formData.append('Data.AdditionalChargeOrderNo',       mappingData.orderNumber   || '');
    formData.append('Data.AdditionalChargeOrderDocument', this.files[this.fileType.orderPdfFile]?.file?.name || '');
    formData.append('Data.AdditionalChargeOrderFromDate', mappingData.orderFromDate || '');
    formData.append('Data.AdditionalChargeOrderToDate',   mappingData.orderToDate   || '');

    // ── Audit ──
    formData.append('Data.IsActive',   'true');
    formData.append('Data.CreatedBy',  '0');
    formData.append('Data.ApprovedBy', '0');
    formData.append('Data.UpdatedBy',  '0');
    formData.append('Data.DeletedBy',  '0');

    // ── Console ──
    const formDataObj: Record<string, any> = {};
    formData.forEach((value, key) => { formDataObj[key] = value; });
    console.log('📋 onSave() payload:', formDataObj);

    this.isSaving = true;

    this.api.post(this.url.addUsersMappingsReq(), formData).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        if (res?.status) {
          const successMessage = this.getSuccessMessage(res?.message);
          this.notify.showNotification('success', successMessage);
          this.router.navigateByUrl('/user/new-user-mapping');
        } else {
          this.notify.showNotification('error', res?.message || constants.apiError);
        }
      },
      error: (err: Error) => {
        this.isSaving = false;
        console.error('onSave() API error:', err);
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  // ===================== RESET =====================
  resetMappingForm(): void {
    if (this.isEditMode && this.editingRecord) {
      this.populateEditData(this.editingRecord);
      return;
    }

    this.showAdditionalChargeSection = false;

    this.roleMappingForm.reset({
      court:         null,
      division:      null,
      district:      null,
      office:        null,
      designation:   null,
      role:          null,
      isAdditional:  'no',
      orderNumber:   null,
      orderFromDate: null,
      orderToDate:   null,
    });

    this.districtDropdown    = [];
    this.officeDropdown      = [];
    this.designationDropdown = [];
    this.courtDropdown       = [];

    this.files         = {};
    this.previewUrlMap = {};

    this.userLookupMessage = '';
    this.ssoDetails        = null;
    this.ssoId             = '';

    this.applyRoleBasedValidation();
  }

  // ===================== NAVIGATION =====================
  goBack(): void {
    this.router.navigateByUrl('/user/new-user-mapping');
  }
}
