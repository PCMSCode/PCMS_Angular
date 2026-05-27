import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, Column, ProvidedColumnGroup } from 'ag-grid-community';
import { NgSelectModule } from '@ng-select/ng-select';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { GridActionButtonComponent } from '../../shared/components/grid-action-button/grid-action-button.component';
import { ConfirmationPopUpComponent } from '../../shared/components/confirmation-pop-up/confirmation-pop-up.component';
import { AdditionalChargeOrderDetailsDialogComponent } from '../../shared/components/additional-charge-order-details-dialog/additional-charge-order-details-dialog.component';
import { ApiService } from '../../shared/services/api.service';
import { NotificationService } from '../../shared/services/notification.service';
import { SessionContextService } from '../../shared/services/session-context.service';
import { UrlService } from '../../shared/services/url.service';
import { XlsxService } from '../../shared/services/xlsx.service';
import { DropdownListInterface } from '../../shared/model/shared.model';
import constants from '../../shared/utils/constants';

@Component({
  selector: 'app-user-mapping-by-admin',
  standalone: true,
  imports: [
    CommonModule,
    NgSelectModule,
    ReactiveFormsModule,
    FormsModule,
    AgGridAngular
  ],
  templateUrl: './user-mapping-by-admin.component.html',
  styleUrl: './user-mapping-by-admin.component.css',
  animations: [
    trigger('slideInOut', [
      state('in', style({ height: '*', opacity: 1 })),
      state('out', style({ height: '0px', opacity: 0 })),
      transition('in => out', [animate('200ms ease-in-out')]),
      transition('out => in', [animate('200ms ease-in')])
    ])
  ]
})
export class UserMappingByAdminComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly api = inject(ApiService);
  private readonly url = inject(UrlService);
  private readonly notify = inject(NotificationService);
  private readonly sessionContext = inject(SessionContextService);
  private readonly excel = inject(XlsxService);
  private readonly datePipe = inject(DatePipe);

  colDef: ColDef[] = [];
  userMappings: any[] = [];
  filteredUserMappings: any[] = [];
  pagedUserMappings: any[] = [];

  isFormCollapsed = true;
  buttonText = 'Show Filter';

  pageSize = 10;
  currentPage = 1;
  totalRecords = 0;
  sortColumn = '';
  sortBy = '';

  roleDropdown: DropdownListInterface[] = [];

  userMappingFilterForm: FormGroup = new FormGroup({
    searchText: new FormControl(''),
    roleId: new FormControl(null)
  });

  get animationState(): string {
    return this.isFormCollapsed ? 'out' : 'in';
  }

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize) || 1;
  }

  ngOnInit(): void {
    this.createGrid();
    this.getRolesDropdown();
    this.loadMappings();
    this.updateButtonText(this.isFormCollapsed);
  }

  private isTruthy(value: unknown): boolean {
    const normalized = String(value ?? '').trim().toLowerCase();
    return value === true || value === 1 || normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'y';
  }

  createGrid(): void {
    this.colDef = [
      {
        field: 'RowID',
        headerName: 'Sr No',
        width: 90,
        pinned: 'left',
        sortable: false,
        valueGetter: (params) => {
          const rowIndex = params.node?.rowIndex || 0;
          return ((this.currentPage - 1) * this.pageSize) + rowIndex + 1;
        }
      },
      {
        field: 'RUserName',
        headerName: 'Name / SSO ID',
        flex: 1.2,
        minWidth: 230,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        filter: false,
        cellRenderer: (params: any) => {
          const displayName = params.data?.RUserName || params.data?.rUserName || '-';
          const sso = params.data?.RSSOID || params.data?.Rssoid || params.data?.rssoid || '-';
          const isAdditionalCharge = this.isTruthy(params.data?.IsAdditionalCharge ?? params.data?.isAdditionalCharge);
          const additionalChargeLabel = params.data?.AdditionalCharge ?? params.data?.additionalCharge ?? 'Additional Charge';
          const additionalLine = isAdditionalCharge
            ? `<p style="margin:2px 0 0; color:#92400e; font-size:12px; font-weight:700;">(${additionalChargeLabel})</p>`
            : '';

          return `
          <div style="line-height:1.45; padding: 4px 0;">
            <p style="margin:0; font-weight:600; color:#1f2937;">${displayName}</p>
            <p style="margin:0; color:#6b7280; font-size:12px;">${sso}</p>
            ${additionalLine}
          </div>
        `;
        }
      },
      {
        field: 'RoleName',
        headerName: 'Role / Designation',
        flex: 1,
        minWidth: 220,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        filter: false,
        cellRenderer: (params: any) => `
          <div style="line-height:1.45; padding: 4px 0;">
            <p style="margin:0; font-weight:600; color:#1f2937;">${params.data?.RoleName || params.data?.roleName || '-'}</p>
            <p style="margin:0; color:#6b7280; font-size:12px;">${params.data?.RDesignationName || params.data?.DesignationName || params.data?.designationName || '-'}</p>
          </div>
        `
      },
      {
        field: 'DivisionName',
        headerName: 'Division / District',
        flex: 1,
        minWidth: 220,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        filter: false,
        cellRenderer: (params: any) => `
          <div style="line-height:1.45; padding: 4px 0;">
            <p style="margin:0; font-weight:600; color:#1f2937;">${params.data?.DivisionName || params.data?.divisionName || '-'}</p>
            <p style="margin:0; color:#6b7280; font-size:12px;">${params.data?.DistrictName || params.data?.districtName || '-'}</p>
          </div>
        `
      },
      {
        field: 'OfficeName',
        headerName: 'Office',
        flex: 1,
        minWidth: 180,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        filter: false
      },
      {
        field: 'CourtName',
        headerName: 'Court',
        flex: 1,
        minWidth: 180,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        filter: false
      },
      {
        headerName: 'IsAdditional Yes/No',
        minWidth: 120,
        flex: 0.9,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
        filter: false,
        sortable: false,
        cellRenderer: (params: any) => {
          const isAdditionalCharge = this.isTruthy(params.data?.IsAdditionalCharge ?? params.data?.isAdditionalCharge);
          if (!isAdditionalCharge) {
            return '<span style="font-weight:700; color:#0b1c2d;">No</span>';
          }

          return `
            <div style="display:flex; gap:8px; align-items:center; justify-content:center;">
              <button type="button" class="order-view-btn" data-ac="doc" title="Document Details" aria-label="Document Details">
                <i class="fa-solid fa-file-lines" aria-hidden="true"></i>
              </button>
              <button type="button" class="order-view-btn" data-ac="view" title="View Document" aria-label="View Document">
                <i class="fa-solid fa-eye" aria-hidden="true"></i>
              </button>
            </div>
          `;
        },
        onCellClicked: (params: any) => this.onAdditionalChargeCellClick(params)
      },
      {
        field: 'action',
        headerName: 'Action',
        pinned: 'right',
        width: 110,
        cellRenderer: GridActionButtonComponent,
        cellRendererParams: {
          edit: (row: any) => this.editUser(row),
          delete: (row: any) => this.confirmDelete(row)
        }
      }
    ];
  }

  onAdditionalChargeCellClick(params: any): void {
    const target = (params?.event?.target as HTMLElement | null);
    const action = target?.closest('button')?.getAttribute('data-ac') || '';
    const row = params?.data;
    if (!row) return;

    if (action === 'doc') {
      this.openAdditionalChargeDetails(row);
      return;
    }

    if (action === 'view') {
      this.viewAdditionalChargeDocument(row);
    }
  }

  openAdditionalChargeDetails(row: any): void {
    this.dialog.open(AdditionalChargeOrderDetailsDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      panelClass: 'additional-charge-order-details-dialog-panel',
      data: { row }
    });
  }

  viewAdditionalChargeDocument(row: any): void {
    const docPath = row?.AdditionalChargeOrderDocument ?? row?.additionalChargeOrderDocument;
    if (!docPath) {
      this.notify.showNotification('error', 'Document not available');
      return;
    }

    const normalized = String(docPath).trim();
    if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
      window.open(normalized, '_blank');
      return;
    }

    window.open(`${this.url.getMasterFileUrl(normalized)}`, '_blank');
  }

  exportExcel(): void {
    const data = this.filteredUserMappings?.length ? this.filteredUserMappings : [];
    if (!data.length) {
      this.notify.showNotification('info', 'No Record To Export');
      return;
    }

    const columnHeaders: { [key: string]: string } = {
      SrNo: 'Sr No',
      Name: 'Name',
      SSOID: 'SSO ID',
      Role: 'Role',
      Designation: 'Designation',
      Division: 'Division',
      District: 'District',
      Office: 'Office',
      Court: 'Court',
      IsAdditionalCharge: 'IsAdditional',
      AdditionalChargeOrderNo: 'Order No',
      AdditionalChargeOrderFromDate: 'Order From Date',
      AdditionalChargeOrderToDate: 'Order To Date',
      RemainingDays: 'RemainingDays',
      ApprovedBySSOID: 'Approved By',
      ApprovedByDate: 'Approved Date'
    };

    const modifiedData = data.map((row: any, index: number) => ({
      SrNo: index + 1,
      Name: row?.RUserName ?? row?.rUserName ?? '',
      SSOID: row?.RSSOID ?? row?.Rssoid ?? row?.rssoid ?? '',
      Role: row?.RoleName ?? row?.roleName ?? '',
      Designation: row?.RDesignationName ?? row?.DesignationName ?? row?.designationName ?? '',
      Division: row?.DivisionName ?? row?.divisionName ?? '',
      District: row?.DistrictName ?? row?.districtName ?? '',
      Office: row?.OfficeName ?? row?.officeName ?? '',
      Court: row?.CourtName ?? row?.courtName ?? '',
      IsAdditionalCharge: this.isTruthy(row?.IsAdditionalCharge ?? row?.isAdditionalCharge) ? 'Yes' : 'No',
      AdditionalChargeOrderNo: row?.AdditionalChargeOrderNo ?? row?.additionalChargeOrderNo ?? '',
      AdditionalChargeOrderFromDate: row?.AdditionalChargeOrderFromDate ?? row?.additionalChargeOrderFromDate ?? '',
      AdditionalChargeOrderToDate: row?.AdditionalChargeOrderToDate ?? row?.additionalChargeOrderToDate ?? '',
      RemainingDays: row?.RemainingDays ?? row?.remainingDays ?? '',
      ApprovedBySSOID: row?.ApprovedBySSOID ?? row?.approvedBySSOID ?? '',
      ApprovedByDate: row?.ApprovedByDate ?? row?.approvedByDate ?? ''
    }));

    const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
    this.excel.exportAgGridAsExcelWithHeading(
      modifiedData,
      columnHeaders,
      'User Mapping By Admin',
      formattedDate ? ` \n ( As on ${formattedDate})` : ''
    );
  }

  exportPDF(): void {
    const data = this.filteredUserMappings?.length ? this.filteredUserMappings : [];
    if (!data.length) {
      this.notify.showNotification('info', 'No Record To Export');
      return;
    }

    const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
    const headers = [
      'Government of Rajasthan',
      'Prosecution Department',
      '(Prosecution Case Management System)',
      'User Mapping By Admin',
      '( As on ' + (formattedDate || '') + ')'
    ];

    const columns = [
      { header: 'Sr. No.', dataKey: 'SrNo' },
      { header: 'Name', dataKey: 'Name' },
      { header: 'SSO ID', dataKey: 'SSOID' },
      { header: 'Role', dataKey: 'Role' },
      { header: 'Division', dataKey: 'Division' },
      { header: 'District', dataKey: 'District' },
      { header: 'Office', dataKey: 'Office' },
      { header: 'Court', dataKey: 'Court' },
      { header: 'IsAdditional', dataKey: 'IsAdditionalCharge' },
      { header: 'Order No', dataKey: 'AdditionalChargeOrderNo' },
      { header: 'From', dataKey: 'AdditionalChargeOrderFromDate' },
      { header: 'To', dataKey: 'AdditionalChargeOrderToDate' },
      { header: 'RemainingDays', dataKey: 'RemainingDays' }
    ];

    const rows = data.map((row: any, index: number) => ({
      SrNo: index + 1,
      Name: row?.RUserName ?? row?.rUserName ?? '',
      SSOID: row?.RSSOID ?? row?.Rssoid ?? row?.rssoid ?? '',
      Role: row?.RoleName ?? row?.roleName ?? '',
      Division: row?.DivisionName ?? row?.divisionName ?? '',
      District: row?.DistrictName ?? row?.districtName ?? '',
      Office: row?.OfficeName ?? row?.officeName ?? '',
      Court: row?.CourtName ?? row?.courtName ?? '',
      IsAdditionalCharge: this.isTruthy(row?.IsAdditionalCharge ?? row?.isAdditionalCharge) ? 'Yes' : 'No',
      AdditionalChargeOrderNo: row?.AdditionalChargeOrderNo ?? row?.additionalChargeOrderNo ?? '',
      AdditionalChargeOrderFromDate: row?.AdditionalChargeOrderFromDate ?? row?.additionalChargeOrderFromDate ?? '',
      AdditionalChargeOrderToDate: row?.AdditionalChargeOrderToDate ?? row?.additionalChargeOrderToDate ?? '',
      RemainingDays: row?.RemainingDays ?? row?.remainingDays ?? ''
    }));

    this.excel.exportAllJsonPDF(headers, columns, rows, 'User Mapping By Admin', false);
  }

  loadMappings(): void {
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

    const { searchText, roleId } = this.userMappingFilterForm.getRawValue();
    const normalizedSearch = String(searchText || '').trim();

    const filterRoleId = Number(roleId ?? 0) || 0;
    const filterSsoId = normalizedSearch;
    const filterUserName = normalizedSearch;
    const filterLevelId = 0;
    const filterDepartmentId = 0;
    const filterOfficeId = 0;
    const filterDistrictId = 0;

    const reqParam = {
      Action: 'GetApprovalUser',
      LevelId: filterLevelId,
      RoleId: filterRoleId || sessionRoleId,
      DepartmentId: filterDepartmentId || sessionDepartmentId,
      OfficeId: filterOfficeId || sessionOfficeId,
      SSOID: filterSsoId || sessionSsoId,
      DistrictId: filterDistrictId || sessionDistrictId,
      UserName: filterUserName || sessionUserName,
      DivisionId: sessionDivisionId,
      DesignationId: sessionDesignationId,
      IsActive: 1,
      SortBy: '',
      IsSortByDesc: true,
      PageNo: this.currentPage,
      PageSize: this.pageSize
    };

    this.api.post(this.url.getPermissionMappingList(), reqParam).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.userMappings = res.data || [];
          this.filteredUserMappings = [...this.userMappings];
          this.pagedUserMappings = [...this.userMappings];
          this.totalRecords = Number(res?.pagination?.[0]?.totalRecords ?? res?.pagination?.[0]?.TotalRecords ?? 0) || this.userMappings.length;
        } else {
          this.userMappings = [];
          this.filteredUserMappings = [];
          this.pagedUserMappings = [];
          this.totalRecords = 0;
          this.notify.showNotification('error', res?.message || constants.apiError);
        }
      },
      error: () => {
        this.userMappings = [];
        this.filteredUserMappings = [];
        this.pagedUserMappings = [];
        this.totalRecords = 0;
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  getRolesDropdown(): void {
    this.api.get(this.url.getRoleAuthDropdown()).subscribe({
      next: (res: any) => { this.roleDropdown = res.data || []; },
      error: () => { this.roleDropdown = []; }
    });
  }

  applyFilters(): void {
    const { searchText, roleId } = this.userMappingFilterForm.getRawValue();
    const normalizedSearch = String(searchText || '').trim().toLowerCase();

    this.filteredUserMappings = this.userMappings.filter((item) => {
      const matchesSearch = !normalizedSearch ||
        String(item?.RUserName || item?.rUserName || '').toLowerCase().includes(normalizedSearch) ||
        String(item?.RSSOID || item?.Rssoid || item?.rssoid || '').toLowerCase().includes(normalizedSearch) ||
        String(item?.OfficeName || item?.officeName || '').toLowerCase().includes(normalizedSearch);

      const matchesRole = roleId === null || roleId === undefined || roleId === ''
        ? true
        : String(item?.RoleId ?? item?.roleId ?? '') === String(roleId);
      return matchesSearch && matchesRole;
    });

    this.applySorting();
    this.totalRecords = this.filteredUserMappings.length;

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    this.setPagedRows();
  }

  applySorting(): void {
    if (!this.sortColumn) {
      this.filteredUserMappings = [...this.filteredUserMappings];
      return;
    }

    const isDesc = this.sortBy === '1';
    this.filteredUserMappings = [...this.filteredUserMappings].sort((a: any, b: any) => {
      const firstValue = String(a?.[this.sortColumn] ?? '').toLowerCase();
      const secondValue = String(b?.[this.sortColumn] ?? '').toLowerCase();
      const comparison = firstValue.localeCompare(secondValue, undefined, { numeric: true });
      return isDesc ? comparison * -1 : comparison;
    });
  }

  setPagedRows(): void {
    if (this.pageSize >= 9999999) {
      this.pagedUserMappings = [...this.filteredUserMappings];
      return;
    }

    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedUserMappings = this.filteredUserMappings.slice(startIndex, endIndex);
  }

  toggleForm(): void {
    this.isFormCollapsed = !this.isFormCollapsed;
    this.updateButtonText(this.isFormCollapsed);
  }

  updateButtonText(isCollapsed: boolean): void {
    this.buttonText = isCollapsed ? 'Show Filter' : 'Hide Filter';
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadMappings();
  }

  resetFilter(): void {
    this.userMappingFilterForm.reset({
      searchText: '',
      roleId: null
    });
    this.sortColumn = '';
    this.sortBy = '';
    this.currentPage = 1;
    this.loadMappings();
  }

  onPageSizeChanged(event: Event): void {
    this.pageSize = Number((event.target as HTMLSelectElement).value);
    this.currentPage = 1;
    this.loadMappings();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.loadMappings();
  }

  onColumnHeaderClicked(event: { column: Column | ProvidedColumnGroup }): void {
    if ('getSort' in event.column) {
      const column = event.column as Column;
      const sort = column.getSort();

      if (sort === 'asc' || sort === 'desc') {
        this.sortColumn = column.getColDef().field || '';
        this.sortBy = sort === 'asc' ? '0' : '1';
        this.currentPage = 1;
        this.applyFilters();
      }
    }
  }

  addUser(): void {
    this.router.navigateByUrl('/user/new-user-mapping-admin');
  }

  editUser(user: any): void {
    this.router.navigateByUrl('/user/new-user-mapping-admin', {
      state: {
        userMapping: user,
        isEditMode: true
      }
    });
  }

  confirmDelete(user: any): void {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      width: '350px',
      height: '170px',
      data: { msg: constants.confirmDelete }
    });

    dialogRef.afterClosed().subscribe({
      next: (confirmed: boolean) => {
        if (confirmed) {
          this.deleteUser(user);
        }
      }
    });
  }

  deleteUser(_user: any): void {
    const rid = Number(_user?.RId ?? _user?.rId ?? 0) || 0;
    const reqUserId = Number(_user?.UserId ?? _user?.userId ?? 0) || 0;
    if (!rid) {
      this.notify.showNotification('error', constants.apiError);
      return;
    }

    this.api.post(this.url.DeleteandRejectUsers(rid, reqUserId)).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('delete', res?.msg || res?.message);
          this.loadMappings();
        } else {
          this.notify.showNotification('error', res?.msg || res?.message || constants.apiError);
        }
      },
      error: (err: Error) => {
        console.error(err);
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }
}
