import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { ApiService } from '../shared/services/api.service';
import { UrlService } from '../shared/services/url.service';
import { NotificationService } from '../shared/services/notification.service';
import { DropdownListInterface } from '../shared/model/shared.model';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import constants from '../shared/utils/constants';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { DatePipe, NgClass } from '@angular/common';
import { SessionContextService } from '../shared/services/session-context.service';

@Component({
  selector: 'app-user-mapping',
  standalone: true,
  imports: [NgSelectModule, ReactiveFormsModule, FormsModule, AgGridAngular, DatePipe, NgClass],
  templateUrl: './user-mapping.component.html',
  styleUrl: './user-mapping.component.css'
})
export class UserMappingComponent implements OnInit{

  @ViewChild('redirectBackToSSO', { static: false })
  redirectBackToSSO!: ElementRef<HTMLFormElement>;

  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);
  sessionContext = inject(SessionContextService);
  ssoId : string = '';
  colDef : ColDef[] = [];
  officeDropdown : DropdownListInterface[] = [];
  divisionDropdown : DropdownListInterface[] = [];
  districtDropdown : DropdownListInterface[] = [];
  levelDropdown : DropdownListInterface[] = [];
  roleDropdown : DropdownListInterface[] = [];
  designationDropdown : DropdownListInterface[] = [];
  courtDropdown : DropdownListInterface[] = [];
  sToken : string | null = '';
  ssoDetails : any;
  userMappedRequested : boolean = false;
  permissionMappingRequestList : any;
  mappingReqData : any;
  isSaving : boolean = false;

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
    // RoleId 4 does not require court mapping (hide Judicial Court field).
    return this.selectedRoleId > 0 && ![1, 2, 3, 4].includes(this.selectedRoleId);
  }

  get isSubmitDisabled(): boolean {
    return this.isSaving || !this.roleMappingForm.valid;
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.roleMappingForm.get(controlName);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  roleMappingForm : FormGroup = new FormGroup({
    court : new FormControl(null , [Validators.required]),
    division : new FormControl(null , [Validators.required]),
    district : new FormControl(null , [Validators.required]),
    office : new FormControl(null , [Validators.required]),
    designation : new FormControl(null , [Validators.required]),
    role : new FormControl(null , [Validators.required]),
    // level : new FormControl(null , [Validators.required]),
  })

  ngOnInit(): void {
    this.mappingReqData = history.state?.mappingReqData;
    this.ssoId = history.state?.ssoId || this.mappingReqData?.[0]?.rssoid || 'RTSP.TEST';
    this.userMappedRequested = history.state?.userMappedRequest || false;
    this.createGrid();

    if(!this.userMappedRequested) this.getUserDetailsFromSSO(this.ssoId );
    this.applyRoleBasedValidation();
    if(this.userMappedRequested){
      this.permissionMappingRequestList = this.mappingReqData ?? [];
    } else {
      this.getRolesDropdown();
      this.getDivisionDropdown();
      this.getLevelDropdown();
    }
  }

  getOfficeDropdown(){
    this.roleMappingForm.controls['office'].reset();
    this.roleMappingForm.controls['court'].reset();
    this.officeDropdown = [];
    this.courtDropdown = [];

    if(!this.roleMappingForm.value.district){
      return;
    }

    const reqParams = {
      DistrictId : this.roleMappingForm.value.district
    };

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), reqParams).subscribe({
      next : (res : any) => {
        console.log(res);
        this.officeDropdown = res.data || [];
      },
      error : (err : Error) => {
        console.error(err);
        
      }
    })
  }


  createGrid(){
      this.colDef = [
        // {headerName : 'Sr. No' , field : 'RowID', width : 80 , valueFormatter : e => e.node?.rowIndex + 1},
        { field: 'rUserName', wrapHeaderText: true, autoHeaderHeight: true , cellStyle : {whiteSpace: 'normal'} , autoHeight : true , headerName: 'Name/Role' , flex : 1 , filter : false , cellRenderer : (e : any) => `<div class="flex flex-col gap-0.5 justify-center" style="line-height: 1.5;"><p style="margin: 0; padding: 0;" class="font-semibold text-base">${e.data?.rUserName || '-'}</p><p class="mb-2 text-sm text-gray-600">(${e.data?.roleName || '-'})</p></div>`},
        { field: 'divisionName', wrapHeaderText: true, autoHeaderHeight: true , cellStyle : {whiteSpace: 'normal'} , autoHeight : true , headerName: 'Division/District' , flex : 1 , filter : false , cellRenderer : (e : any) => `<div class="flex flex-col gap-0.5 justify-center" style="line-height: 1.5;"><p style="margin: 0; padding: 0;" class="font-semibold text-base">${e.data?.divisionName || '-'}</p><p class="mb-2 text-gray-600">(${e.data?.districtName || '-'})</p></div>`},
        { field: 'officeName', wrapHeaderText: true, autoHeaderHeight: true , cellStyle : {whiteSpace: 'normal'} , autoHeight : true , headerName: 'Office' , flex : 1 , filter : false ,},
        { field: 'courtName', wrapHeaderText: true, autoHeaderHeight: true , cellStyle : {whiteSpace: 'normal'} , autoHeight : true , headerName: 'Court' , flex : 1 , filter : false ,},
        { field: 'userMapped', wrapHeaderText: true, autoHeaderHeight: true , cellStyle : {whiteSpace: 'normal'} , headerName: 'Status' , flex : 1 , filter : false , cellRenderer : (e : any) => {
  
         if (e.value === 0) {
        return `
           <div class="flex justify-center items-center h-full">
        <p class="status-chip status-chip--pending m-0">
          <i class="fa-solid fa-hourglass-half" aria-hidden="true"></i>
          Pending
        </p>
      </div>
        `;
         }if (e.value === 1) {
        return `
          <div class="flex justify-center items-center h-full">
        <p class="status-chip status-chip--approved m-0">
          <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
          Approved
        </p>
      </div>
        `;
      }if (e.value === 2) {
        return `
          <div class="flex justify-center items-center h-full">
        <p class="status-chip status-chip--rejected m-0">
          <i class="fa-solid fa-circle-xmark" aria-hidden="true"></i>
          Rejected
        </p>
      </div>
        `;
      }
      return '-'
        }},
        // { field: 'action', wrapHeaderText: true, autoHeaderHeight: true , cellStyle : {whiteSpace: 'normal'} , autoHeight : true , headerName: 'Action', width : 130 ,  filter : false , 
        //   cellRenderer : GridActionButtonComponent  , cellRendererParams : {
        //     Type : 'permissionMappingApprove',
        //     permissionMappingApprove : (field : any) => this.permissionMappingApprove(field)
        //   }},
      ]
    }


  getUserDetailsFromSSO(ssoId : string){
    let reqParam = {
      ssoid : ssoId
    }
    this.api.post(this.url.getUserDetailsFromSSO() , reqParam).subscribe({
      next : (res : any) => {
        console.log(res);
        if(res.status){
          this.ssoDetails = res.data[0];
        }else this.notify.showNotification('error' , res.message)
      },
      error : (err : Error) => {
        console.error(err);
        this.notify.showNotification('error' , constants.apiError)
      }
    })
  }


  getLevelDropdown(){
    this.api.get(this.url.getLevelAuthDropdown()).subscribe({
      next : (res : any) => {
        console.log(res);
        this.levelDropdown = res.data;
      },
      error : (err : Error) => {
        console.error(err);
        
      }
    })
  }


  getRolesDropdown(){
    this.api.get(this.url.getRoleAuthDropdownRole()).subscribe({
      next : (res : any) => {
        console.log(res);
        this.roleDropdown = res.data;
      },
      error : (err : Error) => {
        console.error(err);
        
      }
    })
  }
  
  
  getDivisionDropdown(){
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next : (res : any) => {
        console.log(res);
        this.divisionDropdown = res.data;
      },
      error : (err : Error) => {
        console.error(err);
        
      }
    })
  }

  getDistrictDropdown(){
    this.roleMappingForm.controls['district'].reset();
    this.roleMappingForm.controls['office'].reset();
    this.roleMappingForm.controls['court'].reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];

    if(!this.roleMappingForm.value.division){
      return
    }

    const reqParams = {
      DivisionId : this.roleMappingForm.value.division
    };

    this.api.get(this.url.getDistrictAuthDropdown() , reqParams).subscribe({
      next : (res : any) => {
        console.log(res);
        this.districtDropdown = res.data || [];
      },
      error : (err : Error) => {
        console.error(err);
        
      } 
    })
  }

  onSave(){
    if(!this.roleMappingForm.valid){
      this.roleMappingForm.markAllAsTouched();
      return
    }

    this.isSaving = true;
    const mappingData = this.getSanitizedMappingData();
    let reqParam = {
      "tocken": this.api.token || localStorage.getItem('stoken'),
      "data": {
        "rId": 0,
        "rssoid": this.ssoId || '',
        "rUserName": this.ssoDetails?.displayName || '',
        "rDesignationId": 0,
        "rDesignationName": this.ssoDetails?.designation || "",
        "rDepartmentId": 0,
        "rDepartmentName": this.ssoDetails?.department || '',
        "rdob": this.ssoDetails?.dateOfBirth || '',
        "rGender": this.ssoDetails?.gender || '',
        "rOfficialMail": this.ssoDetails?.mailOfficial || '',
        "rMobile": this.ssoDetails?.mobile || '',
        "contact": "",
        "rAadhaarId": this.ssoDetails?.aadhaarId || '',
        "rBhamashahId": this.ssoDetails?.bhamashahId || '',
        "rBhamashahMemberId": this.ssoDetails?.bhamashahMemberId || '',
        "rImage": this.ssoDetails?.jpegPhoto || "",
        "levelId": this.roleMappingForm.value?.level || 0,
        "roleId": mappingData.roleId,
        "divisionId": mappingData.divisionId,
        "districtId": mappingData.districtId,
        "officeId": mappingData.officeId,
        "designationId": mappingData.designationId,
        "courtId": mappingData.courtId,
        "isActive": true,
        "createdBy": 0,
        "approvedBy": 0,
        "updatedBy": 0,
        "deletedBy": 0
      }
    }
    this.api.post(this.url.addUserMappingReq() , reqParam).subscribe({
      next : (res : any) => {
        this.isSaving = false;
        if(res?.status){
          const successMessage = this.getSuccessMessage(res?.message);
          this.notify.showNotification('success' , successMessage);
          this.permissionMappingRequestList = this.buildMappingPreviewList(reqParam.data);
          this.userMappedRequested = true;
        } else {
          this.notify.showNotification('error' , res?.message || constants.apiError);
        }
      },
      error : (err : Error) => {
        this.isSaving = false;
        console.error(err);
        this.notify.showNotification('error' , constants.apiError)
      }
    })
  }

  getSuccessMessage(message: string): string {
    if (!message) return 'Added Successfully';
    return message.split(';')[0]?.trim() || 'Added Successfully';
  }

  getDropdownText(list: DropdownListInterface[], value: any): string {
    if (value === null || value === undefined || value === '') return '-';
    return list.find((item: DropdownListInterface) => String(item?.value) === String(value))?.text || '-';
  }

  private getSanitizedMappingData(): {
    roleId: number;
    designationId: number;
    divisionId: number;
    districtId: number;
    officeId: number;
    courtId: number;
  } {
    const formValue = this.roleMappingForm.getRawValue();

    return {
      roleId: Number(formValue.role) || 0,
      designationId: this.showDesignationField ? Number(formValue.designation) || 0 : 0,
      divisionId: this.showDivisionField ? Number(formValue.division) || 0 : 0,
      districtId: this.showDistrictField ? Number(formValue.district) || 0 : 0,
      officeId: this.showOfficeField ? Number(formValue.office) || 0 : 0,
      courtId: this.showCourtField ? Number(formValue.court) || 0 : 0
    };
  }

  buildMappingPreviewList(data: any): any[] {
    return [{
      rUserName: data?.rUserName || this.ssoDetails?.displayName || '-',
      roleName: this.getDropdownText(this.roleDropdown, data?.roleId),
      divisionName: this.getDropdownText(this.divisionDropdown, data?.divisionId),
      districtName: this.getDropdownText(this.districtDropdown, data?.districtId),
      officeName: this.getDropdownText(this.officeDropdown, data?.officeId),
      courtName: this.getDropdownText(this.courtDropdown, data?.courtId),
      userMapped: 0
    }];
  }

  resetMappingForm(): void {
    this.roleMappingForm.reset({
      court: null,
      division: null,
      district: null,
      office: null,
      designation: null,
      role: null,
    });
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.designationDropdown = [];
    this.courtDropdown = [];
    this.applyRoleBasedValidation();
  }
  
  
  
  getDesignationDropdown(){
    this.roleMappingForm.controls['designation'].reset();
    this.designationDropdown = [];
    this.applyRoleBasedValidation();

    if(!this.roleMappingForm.value.role){
      return;
    }

    const reqParams = {
      RoleId : this.roleMappingForm.value.role
    };
    this.api.get(this.url.getDesignationByRoleIdDropdown(), reqParams).subscribe({
      next : (res : any) => {
        console.log(res);
        this.designationDropdown = res.data || [];
      },
      error : (err : Error) => {
        console.error(err);
        
      }
    })
  }
  
  
  getCourtDropdown(){
    this.roleMappingForm.controls['court'].reset();
    this.courtDropdown = [];

    if(!this.showCourtField){
      return;
    }

    if(!this.roleMappingForm.value.office){
      return;
    }

    const reqParams = {
      OfficeId : this.roleMappingForm.value.office
    };

    this.api.get(this.url.getCourtNamesByOfficeIdDropdown(), reqParams).subscribe({
      next : (res : any) => {
        console.log(res);
        this.courtDropdown = res.data || [];
      },
      error : (err : Error) => {
        console.error(err);
        
      }
    })
  }

  onRoleChange(): void {
    this.getDesignationDropdown();
  }

  applyRoleBasedValidation(): void {
    const roleId = this.selectedRoleId;
    const designationControl = this.roleMappingForm.controls['designation'];
    const divisionControl = this.roleMappingForm.controls['division'];
    const districtControl = this.roleMappingForm.controls['district'];
    const officeControl = this.roleMappingForm.controls['office'];
    const courtControl = this.roleMappingForm.controls['court'];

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
      this.districtDropdown = [];
      this.officeDropdown = [];
      this.courtDropdown = [];
    } else if ([1, 2].includes(roleId)) {
      designationControl.setValidators([Validators.required]);
      divisionControl.reset();
      districtControl.reset();
      officeControl.reset();
      courtControl.reset();
      this.districtDropdown = [];
      this.officeDropdown = [];
      this.courtDropdown = [];
    } else if (roleId === 3) {
      designationControl.setValidators([Validators.required]);
      divisionControl.setValidators([Validators.required]);
      districtControl.reset();
      officeControl.reset();
      courtControl.reset();
      this.districtDropdown = [];
      this.officeDropdown = [];
      this.courtDropdown = [];
    } else if (roleId === 4) {
      designationControl.setValidators([Validators.required]);
      divisionControl.setValidators([Validators.required]);
      districtControl.setValidators([Validators.required]);
      officeControl.setValidators([Validators.required]);
      // Court is intentionally not required/used for RoleId 4.
      courtControl.reset();
      this.courtDropdown = [];
    } else if (roleId) {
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
  }

  



  backToSso(){
    this.sToken = localStorage.getItem('stoken');
    this.redirectBackToSSO.nativeElement.action = constants?.backTOSSO
    this.sessionContext.clear();
    localStorage.clear();
    this.redirectBackToSSO.nativeElement.submit();
  }

}
