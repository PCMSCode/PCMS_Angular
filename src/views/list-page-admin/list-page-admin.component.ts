import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule, DatePipe } from '@angular/common';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { DropdownListInterface } from '../shared/model/shared.model';
import { ApiService } from '../shared/services/api.service';
import { UrlService } from '../shared/services/url.service';
import { NotificationService } from '../shared/services/notification.service';
import { XlsxService } from '../shared/services/xlsx.service';
import { GridActionButtonComponent } from '../shared/components/grid-action-button/grid-action-button.component';
import { ConfirmationPopUpComponent } from '../shared/components/confirmation-pop-up/confirmation-pop-up.component';
import constants from '../shared/utils/constants';
import { SessionContextService } from '../shared/services/session-context.service';

@Component({
  selector: 'app-list-page-admin',
  standalone: true,
  imports: [
    AgGridAngular,
    ReactiveFormsModule,
    FormsModule,
    NgSelectModule,
    CommonModule
  ],
  templateUrl: './list-page-admin.component.html',
  styleUrl: './list-page-admin.component.css',
  animations: [
    trigger('slideInOut', [
      state('in',  style({ height: '*',    opacity: 1 })),
      state('out', style({ height: '0px', opacity: 0 })),
      transition('in => out', [animate('200ms ease-in-out')]),
      transition('out => in', [animate('200ms ease-in')])
    ])
  ]
})
export class ListPageAdminComponent implements OnInit {

  // ===================== GRID =====================
  colDef: ColDef[] = [];
  permissionMappingRequestList: any[] = [];

  // ===================== PAGINATION =====================
  pageSize:     number = 10;
  currentPage:  number = 1;
  totalRecords: number = 0;

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize) || 1;
  }

  // ===================== SERVICES =====================
  api    = inject(ApiService);
  url    = inject(UrlService);
  notify = inject(NotificationService);
  router = inject(Router);
  dialog = inject(MatDialog);
  sessionContext = inject(SessionContextService);
  excel = inject(XlsxService);
  datePipe = inject(DatePipe);

  // ===================== DROPDOWNS =====================
  roleDropdown:        DropdownListInterface[] = [];
  designationDropdown: DropdownListInterface[] = [];
  divisionDropdown:    DropdownListInterface[] = [];
  districtDropdown:    DropdownListInterface[] = [];
  officeDropdown:      DropdownListInterface[] = [];

  // ===================== STATUS COUNTS =====================
  statusCounts = {
    pending:  0,
    approved: 0,
    rejected: 0
  };

  // ===================== FILTER FORM =====================
  permissionMappingFilterForm: FormGroup = new FormGroup({
    role:        new FormControl(null),
    designation: new FormControl(null),
    division:    new FormControl(null),
    district:    new FormControl(null),
    office:      new FormControl(null),
    sso:         new FormControl(null),
    userName:    new FormControl(null)
  });

  // ===================== FILTER TOGGLE =====================
  isFormCollapsed = true;
  buttonText      = 'Show Filter';

  get animationState() {
    return this.isFormCollapsed ? 'out' : 'in';
  }

  toggleForm(): void {
    this.isFormCollapsed = !this.isFormCollapsed;
    this.buttonText = this.isFormCollapsed ? 'Show Filter' : 'Hide Filter';
    localStorage.setItem('registrationFormHidden', this.isFormCollapsed.toString());
  }

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.createGrid();
    this.getPermissionMappingList();
    this.getRolesDropdown();
    this.getDivisionDropdown();
  }

  // ===================== GRID SETUP =====================
  createGrid(): void {
    this.colDef = [
      {
        headerName: 'Sr. No',
        field: 'RowID',
        width: 80,
        sortable: false,
        valueGetter: (params) => {
          const rowIndex = params.node?.rowIndex ?? 0;
          return ((this.currentPage - 1) * this.pageSize) + rowIndex + 1;
        }
      },
      {
        field: 'RUserName',
        headerName: 'Name / Role',
        flex: 1,
        filter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        cellRenderer: (e: any) => `
          <div style="line-height:1.45; padding: 4px 0;">
            <p style="margin:0; font-weight:600; color:#1f2937;">${e.data?.RUserName || '-'}</p>
            <p style="margin:0; color:#6b7280; font-size:12px;">${e.data?.RoleName || '-'}</p>
          </div>`
      },
      {
        field: 'DivisionName',
        headerName: 'Division / District',
        flex: 1,
        filter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        cellRenderer: (e: any) => `
          <div style="line-height:1.45; padding: 4px 0;">
            <p style="margin:0; font-weight:600; color:#1f2937;">${e.data?.DivisionName || '-'}</p>
            <p style="margin:0; color:#6b7280; font-size:12px;">${e.data?.DistrictName || '-'}</p>
          </div>`
      },
      {
        field: 'OfficeName',
        headerName: 'Office',
        flex: 1,
        filter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true
      },
      {
        field: 'CourtName',
        headerName: 'Court',
        flex: 1,
        filter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true
      },
      {
        field: 'UserMapped',
        headerName: 'Status',
        minWidth: 100,
        width: 100,
        filter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
        cellRenderer: (e: any) => {
          const statusMap: Record<number, { className: string; iconClass: string; title: string }> = {
            0: { className: 'status-icon-only status-icon-only--pending',  iconClass: 'fa-solid fa-hourglass-half', title: 'Pending'  },
            1: { className: 'status-icon-only status-icon-only--approved', iconClass: 'fa-solid fa-circle-check',   title: 'Approved' },
            2: { className: 'status-icon-only status-icon-only--rejected', iconClass: 'fa-solid fa-circle-xmark',   title: 'Rejected' }
          };
          const s = statusMap[e.value] ?? statusMap[0];
          return `<span class="${s.className}" title="${s.title}">
                    <i class="${s.iconClass}" aria-hidden="true"></i>
                  </span>`;
        }
      },
      {
        field: 'action',
        headerName: 'Action',
        width: 150,
        filter: false,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellClass: 'pm-action-cell-host',
        cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
        autoHeight: true,
        cellRenderer: GridActionButtonComponent,
        cellRendererParams: {
          Type: 'permissionMappingApprove',
          permissionMappingApprove: (field: any) => this.confirmPermissionMappingApprove(field),
          permissionMappingReject:  (field: any) => this.confirmPermissionMappingReject(field),         
          permissionMappingToggle:  (field: any, status: boolean) => this.confirActiveDeactivePermissionMapping(field, status)
        }
      }
    ];
  }

  // ===================== STATUS COUNTS =====================
  calculateStatusCounts(): void {
    this.statusCounts = {
      pending: this.permissionMappingRequestList.filter(
        item => String(item?.UserMapped ?? '') === '0'
      ).length,
      approved: this.permissionMappingRequestList.filter(
        item => String(item?.UserMapped ?? '') === '1'
      ).length,
      rejected: this.permissionMappingRequestList.filter(
        item => String(item?.UserMapped ?? '') === '2'
      ).length
    };
  }

  // ===================== DROPDOWNS =====================
  getRolesDropdown(): void {
    this.api.get(this.url.getRoleAuthDropdownRole()).subscribe({
      next:  (res: any) => { this.roleDropdown = res.data || []; },
      error: () => {}
    });
  }

  getDivisionDropdown(): void {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next:  (res: any) => { this.divisionDropdown = res.data || []; },
      error: () => { this.divisionDropdown = []; }
    });
  }

  onRoleChange(): void {
    this.permissionMappingFilterForm.controls['designation'].reset();
    this.designationDropdown = [];

    const roleId = Number(this.permissionMappingFilterForm.value.role ?? 0) || 0;
    if (!roleId) return;

    this.api.get(this.url.getDesignationByRoleIdDropdown(), { RoleId: roleId }).subscribe({
      next:  (res: any) => { this.designationDropdown = res.data || []; },
      error: () => { this.designationDropdown = []; }
    });
  }

  onDivisionChange(): void {
    this.permissionMappingFilterForm.controls['district'].reset();
    this.permissionMappingFilterForm.controls['office'].reset();
    this.districtDropdown = [];
    this.officeDropdown = [];

    const divisionId = Number(this.permissionMappingFilterForm.value.division ?? 0) || 0;
    if (!divisionId) return;

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next:  (res: any) => { this.districtDropdown = res.data || []; },
      error: () => { this.districtDropdown = []; }
    });
  }

  onDistrictChange(): void {
    this.permissionMappingFilterForm.controls['office'].reset();
    this.officeDropdown = [];

    const districtId = Number(this.permissionMappingFilterForm.value.district ?? 0) || 0;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next:  (res: any) => { this.officeDropdown = res.data || []; },
      error: () => { this.officeDropdown = []; }
    });
  }

  // ===================== LIST =====================
  getPermissionMappingList(): void {
    const sessionRole: any = this.sessionContext.getSelectedRole() || {};
    const sessionUser: any = sessionRole?.loginUserData || {};

    const sessionRoleId =
      Number(sessionRole?.roleId ?? sessionUser?.roleId ?? sessionUser?.RoleId ?? 0) || 0;
    const sessionDepartmentId =
      Number(sessionUser?.departmentId ?? sessionUser?.DepartmentId ?? sessionUser?.deptId ?? 0) || 0;
    const sessionOfficeId =
      Number(sessionUser?.officeId ?? sessionUser?.OfficeId ?? 0) || 0;
    const sessionDistrictId =
      Number(sessionUser?.districtId ?? sessionUser?.DistrictId ?? 0) || 0;
    const sessionDivisionId =
      Number(sessionUser?.divisionId ?? sessionUser?.DivisionId ?? 0) || 0;
    const sessionDesignationId =
      Number(sessionUser?.designationId ?? sessionUser?.DesignationId ?? 0) || 0;
    const sessionSsoId =
      String(sessionUser?.ssoid ?? sessionUser?.SSOID ?? sessionUser?.SsoId ?? '').trim();
    const sessionUserName =
      String(sessionUser?.userName ?? sessionUser?.username ?? sessionUser?.name ?? '').trim();

    const filterRoleId        = Number(this.permissionMappingFilterForm.value.role        ?? 0) || 0;
    const filterDesignationId = Number(this.permissionMappingFilterForm.value.designation ?? 0) || 0;
    const filterDivisionId    = Number(this.permissionMappingFilterForm.value.division    ?? 0) || 0;
    const filterDistrictId    = Number(this.permissionMappingFilterForm.value.district    ?? 0) || 0;
    const filterOfficeId      = Number(this.permissionMappingFilterForm.value.office      ?? 0) || 0;
    const filterSsoId         = String(this.permissionMappingFilterForm.value.sso         ?? '').trim();
    const filterUserName      = String(this.permissionMappingFilterForm.value.userName    ?? '').trim();

    const reqParam = {
      Action:'GetUserMapReqList',
      LevelId:      0,
      RoleId:       filterRoleId       || sessionRoleId,
      DepartmentId: sessionDepartmentId,
      OfficeId:     filterOfficeId     || sessionOfficeId,
      SSOID:        filterSsoId        || sessionSsoId,
      DistrictId:   filterDistrictId   || sessionDistrictId,
      UserName:     filterUserName     || sessionUserName,
      DivisionId:   filterDivisionId   || sessionDivisionId,
      DesignationId: filterDesignationId || sessionDesignationId,
      IsActive:     -1,
      SortBy:       '',
      IsSortByDesc: true,
      PageNo:       this.currentPage,
      PageSize:     this.pageSize
    };  

    this.api.post(this.url.getPermissionMappingList(), reqParam).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.permissionMappingRequestList = res.data;
          this.totalRecords = res.pagination[0]?.totalRecords;
          this.calculateStatusCounts();
        } else {
          this.permissionMappingRequestList = [];
          this.totalRecords = 0;
          this.calculateStatusCounts();
          this.notify.showNotification('error', res.message);
        }
      },
      error: () => {
        this.permissionMappingRequestList = [];
        this.totalRecords = 0;
        this.calculateStatusCounts();
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  // ===================== APPROVE / REJECT =====================
  confirmPermissionMappingApprove(e: any): void {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      height: '170px',
      width:  '350px',
      data:   { msg: constants.confirmPermissionMap }
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean) => { if (res) this.permissionMappingApprove(e); }
    });
  }

  confirmPermissionMappingReject(e: any): void {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      height: '170px',
      width:  '350px',
      data:   { msg: constants.confirmPermissionReject }
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean) => { if (res) this.permissionMappingReject(e); }
    });
  }

  permissionMappingApprove(e: any): void {
    if (!e?.RId) {
      this.notify.showNotification('error', constants.apiError);
      return;
    }

    const reqParam = {
      tocken:       this.api.token,
      rId:          e?.RId,
      departmentId: 0
    };

    this.api.post(this.url.mapUserBySa(), reqParam).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.notify.showNotification('success', res.message);
          const row = this.permissionMappingRequestList?.find(x => String(x?.RId) === String(e?.RId));
          if (row) {
            row.UserMapped = 1;
            if (row.IsActive === undefined || row.IsActive === null) row.IsActive = true;
          }
          this.getPermissionMappingList();
        } else {
          this.notify.showNotification('error', res.message);
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  permissionMappingReject(e: any): void {
    if (!e?.RId) {
      this.notify.showNotification('error', constants.apiError);
      return;
    }

    this.api.get(this.url.DeleteandRejectUsers(e.RId, e?.UserId ?? e?.userId)).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('delete', res?.msg || res?.message);
          this.getPermissionMappingList();
        } else {
          this.notify.showNotification('error', res?.msg || res?.message || constants.apiError);
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

 
  confirActiveDeactivePermissionMapping(row: any, status: boolean): void {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      width:  '350px',
      height: '170px',
      data:   { msg: constants.confirmDelete }
    });

    dialogRef.afterClosed().subscribe({
      next: (confirmed: boolean) => {
        if (confirmed) {
          // User ne Yes choose kiya — actual toggle API call
          this.permissionMappingToggle(row, status);
        } else {
          // User ne No choose kiya — UI ka toggle wapas pehle wali state pe le jao
          row.IsActive = !status;
        }
      }
    });
  }

  permissionMappingToggle(row: any, status: boolean): void {
    if (!row?.RId) {
      this.notify.showNotification('error', constants.apiError);
      return;
    }

    const prevStatus = row?.IsActive;
    row.IsActive = status; 

    const reqParam = {
      tocken: "",
      id: row.RId,
      status: status,
      actionBy:0
    }; 

    this.api.post(this.url.ActiveDeactiveMapReqUser(), reqParam).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('success', res?.message || 'Updated successfully');
        } else {
          row.IsActive = prevStatus; 
          this.notify.showNotification('error', res?.message || constants.apiError);
        }
      },
      error: () => {
        row.IsActive = prevStatus; // Error — rollback
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  // ===================== SEARCH / RESET =====================
  onSearch(): void {
    this.currentPage = 1;
    this.getPermissionMappingList();
  }

  resetFilter(): void {
    this.permissionMappingFilterForm.reset();
    this.designationDropdown = [];
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.currentPage = 1;
    this.getPermissionMappingList();
  }

  // ===================== PAGINATION =====================
  onPageSizeChanged(event: any): void {
    this.pageSize    = Number(event.target.value);
    this.currentPage = 1;
    this.getPermissionMappingList();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.getPermissionMappingList();
  }

  // ===================== EXPORT =====================
  exportExcel(): void {
    const sessionRole: any = this.sessionContext.getSelectedRole() || {};
    const sessionUser: any = sessionRole?.loginUserData || {};

    const sessionRoleId =
      Number(sessionRole?.roleId ?? sessionUser?.roleId ?? sessionUser?.RoleId ?? 0) || 0;
    const sessionDepartmentId =
      Number(sessionUser?.departmentId ?? sessionUser?.DepartmentId ?? sessionUser?.deptId ?? 0) || 0;
    const sessionOfficeId =
      Number(sessionUser?.officeId ?? sessionUser?.OfficeId ?? 0) || 0;
    const sessionDistrictId =
      Number(sessionUser?.districtId ?? sessionUser?.DistrictId ?? 0) || 0;
    const sessionDivisionId =
      Number(sessionUser?.divisionId ?? sessionUser?.DivisionId ?? 0) || 0;
    const sessionDesignationId =
      Number(sessionUser?.designationId ?? sessionUser?.DesignationId ?? 0) || 0;
    const sessionSsoId =
      String(sessionUser?.ssoid ?? sessionUser?.SSOID ?? sessionUser?.SsoId ?? '').trim();
    const sessionUserName =
      String(sessionUser?.userName ?? sessionUser?.username ?? sessionUser?.name ?? '').trim();

    const filterRoleId       = Number(this.permissionMappingFilterForm.value.role     ?? 0) || 0;
    const filterDepartmentId = Number(this.permissionMappingFilterForm.value.dept     ?? 0) || 0;
    const filterOfficeId     = Number(this.permissionMappingFilterForm.value.office   ?? 0) || 0;
    const filterDistrictId   = Number(this.permissionMappingFilterForm.value.district ?? 0) || 0;
    const filterLevelId      = Number(this.permissionMappingFilterForm.value.level    ?? 0) || 0;
    const filterSsoId        = String(this.permissionMappingFilterForm.value.sso      ?? '').trim();
    const filterUserName     = String(this.permissionMappingFilterForm.value.userName ?? '').trim();

    const reqParam = {
      Action:'GetUserMapReqList',
      LevelId:      filterLevelId,
      RoleId:       filterRoleId       || sessionRoleId,
      DepartmentId: filterDepartmentId || sessionDepartmentId,
      OfficeId:     filterOfficeId     || sessionOfficeId,
      SSOID:        filterSsoId        || sessionSsoId,
      DistrictId:   filterDistrictId   || sessionDistrictId,
      UserName:     filterUserName     || sessionUserName,
      DivisionId:   sessionDivisionId,
      DesignationId: sessionDesignationId,
      IsActive:     -1,
      SortBy:       '',
      IsSortByDesc: true,
      PageNo:       1,
      PageSize:     999999
    };

    this.api.post(this.url.getPermissionMappingList(), reqParam).subscribe({
      next: (res: any) => {
        if (res?.status && res?.data?.length) {
          const columnHeaders: { [key: string]: string } = {
            SrNo: 'Sr No',
            Name: 'Name',
            Role: 'Role',
            Division: 'Division',
            District: 'District',
            Office: 'Office',
            Court: 'Court',
            Status: 'Status'
          };

          const statusText = (value: any): string => {
            const v = Number(value);
            if (v === 1) return 'Approved';
            if (v === 2) return 'Rejected';
            return 'Pending';
          };

          const modifiedData = res.data.map((row: any, index: number) => ({
            SrNo: index + 1,
            Name: row?.RUserName ?? '-',
            Role: row?.RoleName ?? '-',
            Division: row?.DivisionName ?? '-',
            District: row?.DistrictName ?? '-',
            Office: row?.OfficeName ?? '-',
            Court: row?.CourtName ?? '-',
            Status: statusText(row?.UserMapped)
          }));

          const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
          this.excel.exportAgGridAsExcelWithHeading(
            modifiedData,
            columnHeaders,
            'Permission Mapping Request List',
            formattedDate ? ` \n ( As on ${formattedDate})` : ''
          );
        } else {
          this.notify.showNotification('info', 'No Record To Export');
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  exportPDF(): void {
    const sessionRole: any = this.sessionContext.getSelectedRole() || {};
    const sessionUser: any = sessionRole?.loginUserData || {};

    const sessionRoleId =
      Number(sessionRole?.roleId ?? sessionUser?.roleId ?? sessionUser?.RoleId ?? 0) || 0;
    const sessionDepartmentId =
      Number(sessionUser?.departmentId ?? sessionUser?.DepartmentId ?? sessionUser?.deptId ?? 0) || 0;
    const sessionOfficeId =
      Number(sessionUser?.officeId ?? sessionUser?.OfficeId ?? 0) || 0;
    const sessionDistrictId =
      Number(sessionUser?.districtId ?? sessionUser?.DistrictId ?? 0) || 0;
    const sessionDivisionId =
      Number(sessionUser?.divisionId ?? sessionUser?.DivisionId ?? 0) || 0;
    const sessionDesignationId =
      Number(sessionUser?.designationId ?? sessionUser?.DesignationId ?? 0) || 0;
    const sessionSsoId =
      String(sessionUser?.ssoid ?? sessionUser?.SSOID ?? sessionUser?.SsoId ?? '').trim();
    const sessionUserName =
      String(sessionUser?.userName ?? sessionUser?.username ?? sessionUser?.name ?? '').trim();

    const filterRoleId       = Number(this.permissionMappingFilterForm.value.role     ?? 0) || 0;
    const filterDepartmentId = Number(this.permissionMappingFilterForm.value.dept     ?? 0) || 0;
    const filterOfficeId     = Number(this.permissionMappingFilterForm.value.office   ?? 0) || 0;
    const filterDistrictId   = Number(this.permissionMappingFilterForm.value.district ?? 0) || 0;
    const filterLevelId      = Number(this.permissionMappingFilterForm.value.level    ?? 0) || 0;
    const filterSsoId        = String(this.permissionMappingFilterForm.value.sso      ?? '').trim();
    const filterUserName     = String(this.permissionMappingFilterForm.value.userName ?? '').trim();

    const reqParam = {
      Action:'GetUserMapReqList',
      LevelId:      filterLevelId,
      RoleId:       filterRoleId       || sessionRoleId,
      DepartmentId: filterDepartmentId || sessionDepartmentId,
      OfficeId:     filterOfficeId     || sessionOfficeId,
      SSOID:        filterSsoId        || sessionSsoId,
      DistrictId:   filterDistrictId   || sessionDistrictId,
      UserName:     filterUserName     || sessionUserName,
      DivisionId:   sessionDivisionId,
      DesignationId: sessionDesignationId,
      IsActive:     -1,
      SortBy:       '',
      IsSortByDesc: true,
      PageNo:       1,
      PageSize:     999999
    };

    this.api.post(this.url.getPermissionMappingList(), reqParam).subscribe({
      next: (res: any) => {
        if (res?.status && res?.data?.length) {
          const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
          const headers = [
            'Government of Rajasthan',
            'Prosecution Department',
            '(Prosecution Case Management System)',
            'Permission Mapping Request List',
            '( As on ' + (formattedDate || '') + ')'
          ];

          const statusText = (value: any): string => {
            const v = Number(value);
            if (v === 1) return 'Approved';
            if (v === 2) return 'Rejected';
            return 'Pending';
          };

          const columns = [
            { header: 'Sr. No.',   dataKey: 'SrNo' },
            { header: 'Name',      dataKey: 'Name' },
            { header: 'Role',      dataKey: 'Role' },
            { header: 'Division',  dataKey: 'Division' },
            { header: 'District',  dataKey: 'District' },
            { header: 'Office',    dataKey: 'Office' },
            { header: 'Court',     dataKey: 'Court' },
            { header: 'Status',    dataKey: 'Status' }
          ];

          const rows = res.data.map((row: any, index: number) => ({
            SrNo: index + 1,
            Name: row?.RUserName ?? '-',
            Role: row?.RoleName ?? '-',
            Division: row?.DivisionName ?? '-',
            District: row?.DistrictName ?? '-',
            Office: row?.OfficeName ?? '-',
            Court: row?.CourtName ?? '-',
            Status: statusText(row?.UserMapped)
          }));

          this.excel.exportAllJsonPDF(headers, columns, rows, 'Permission Mapping Request List', false);
        } else {
          this.notify.showNotification('info', 'No Record To Export');
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }
}
