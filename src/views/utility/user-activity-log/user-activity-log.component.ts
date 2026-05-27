import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { ApiService } from '../../shared/services/api.service';
import { UrlService } from '../../shared/services/url.service';
import { DropdownListInterface } from '../../shared/model/shared.model';
import { DatePickerComponent } from '../../shared/components/date-picker/date-picker.component';
import { XlsxService } from '../../shared/services/xlsx.service';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-user-activity-log',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgSelectModule, AgGridAngular, DatePickerComponent],
  templateUrl: './user-activity-log.component.html',
  styleUrl: './user-activity-log.component.css',
  providers: [DatePipe],
  animations: [
    trigger('slideInOut', [
      state('in', style({ height: '*', opacity: 1 })),
      state('out', style({ height: '0px', opacity: 0 })),
      transition('in => out', [animate('200ms ease-in-out')]),
      transition('out => in', [animate('200ms ease-in')])
    ])
  ]
})
export class UserActivityLogComponent implements OnInit {
  api = inject(ApiService);
  url = inject(UrlService);
  xlsx = inject(XlsxService);
  datePipe = inject(DatePipe);

  // ===================== FILTER TOGGLE =====================
  isFormCollapsed = true;
  buttonText = 'Show Filter';

  get animationState() {
    return this.isFormCollapsed ? 'out' : 'in';
  }

  roleDropdown: DropdownListInterface[] = [];
  designationDropdown: DropdownListInterface[] = [];

  gridColDef: ColDef[] = [
    { field: 'RowID', headerName: 'Sr. No.', width: 90, pinned: 'left', sortable: false },
    { field: 'RoleDesignation', headerName: 'Role/Designation', flex: 1, filter: false, wrapHeaderText: true, autoHeaderHeight: true, cellStyle: { whiteSpace: 'normal' }, autoHeight: true },
    { field: 'UserNameSSOID', headerName: 'Username/SSOID', flex: 1, filter: false, wrapHeaderText: true, autoHeaderHeight: true, cellStyle: { whiteSpace: 'normal' }, autoHeight: true },
    { field: 'ActivityDate', headerName: 'Date Activity', width: 150, filter: false },
    { field: 'Task', headerName: 'Task', flex: 2, filter: false, wrapHeaderText: true, autoHeaderHeight: true, cellStyle: { whiteSpace: 'normal' }, autoHeight: true },
  ];

  fullData: any[] = [];
  rowData: any[] = [];

  pageSize: number = 10;
  currentPage: number = 1;
  totalRecords: number = 0;

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize) || 1;
  }

  filterForm: FormGroup = new FormGroup({
    role: new FormControl(null),
    designation: new FormControl(null),
    ssoId: new FormControl(''),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
  });

  ngOnInit(): void {
    this.getRoles();
    this.search();
    this.isFormCollapsed = true;
    this.updateButtonText(true);
  }

  toggleForm(): void {
    this.isFormCollapsed = !this.isFormCollapsed;
    this.updateButtonText(this.isFormCollapsed);
  }

  private updateButtonText(isCollapsed: boolean): void {
    this.buttonText = isCollapsed ? 'Show Filter' : 'Hide Filter';
  }

  onRoleChange(): void {
    this.filterForm.controls['designation'].reset();
    this.designationDropdown = [];

    const roleId = Number(this.filterForm.value.role ?? 0) || 0;
    if (!roleId) return;

    this.api.get(this.url.getDesignationByRoleIdDropdown(), { RoleId: roleId }).subscribe({
      next: (res: any) => { this.designationDropdown = res?.data || []; },
      error: () => { this.designationDropdown = []; }
    });
  }

  reset(): void {
    this.filterForm.reset();
    this.designationDropdown = [];
    this.search();
  }

  search(): void {
    this.currentPage = 1;
    const f = this.filterForm.value;

    const roleText = this.getDropdownText(this.roleDropdown, f.role);
    const desigText = this.getDropdownText(this.designationDropdown, f.designation);
    const roleDesignation = [roleText, desigText].filter(Boolean).join(' / ') || '—';
    const sso = String(f.ssoId || '').trim().toUpperCase() || 'RTSP.TEST';

    const baseDate = this.toDisplayDate(f.fromDate) || this.todayDisplay();

    const tasks = [
      'Login',
      'Viewed Case List',
      'Updated Office Master',
      'Searched CNR (e-Court)',
      'Searched FIR (CCTNS)',
      'Exported report (PDF)',
    ];

    this.fullData = Array.from({ length: 12 }).map((_, i) => ({
      RowID: i + 1,
      RoleDesignation: roleDesignation,
      UserNameSSOID: `User ${i + 1} / ${sso}`,
      ActivityDate: baseDate,
      Task: tasks[i % tasks.length],
    }));

    this.totalRecords = this.fullData.length;
    this.applyPagination();
  }

  onPageSizeChanged(event: any): void {
    this.pageSize = Number(event.target.value);
    this.currentPage = 1;
    this.applyPagination();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyPagination();
  }

  private applyPagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.rowData = (this.fullData || []).slice(start, end);
  }

  exportExcel(): void {
    if (!this.fullData?.length) return;
    const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
    const worksheetName = 'User Activity Log';
    const columnHeaders: Record<string, string> = {
      RowID: 'Sr. No.',
      RoleDesignation: 'Role/Designation',
      UserNameSSOID: 'Username/SSOID',
      ActivityDate: 'Date Activity',
      Task: 'Task',
    };
    this.xlsx.exportAgGridAsExcelWithHeading(this.fullData, columnHeaders, worksheetName, formattedDate || '');
  }

  exportPDF(): void {
    if (!this.fullData?.length) return;
    const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
    const headers = [
      'Government of Rajasthan',
      'Prosecution Department',
      '(Prosecution Case Management System)',
      'User Activity Log',
      `( As on ${formattedDate || ''} )`
    ];

    const columns = [
      { header: 'Sr. No.', dataKey: 'RowID' },
      { header: 'Role/Designation', dataKey: 'RoleDesignation' },
      { header: 'Username/SSOID', dataKey: 'UserNameSSOID' },
      { header: 'Date Activity', dataKey: 'ActivityDate' },
      { header: 'Task', dataKey: 'Task' },
    ];

    this.xlsx.exportAllJsonPDF(headers, columns, this.fullData, 'User_Activity_Log');
  }

  private getRoles(): void {
    this.api.get(this.url.getRoleAuthDropdownRole()).subscribe({
      next: (res: any) => { this.roleDropdown = res?.data || []; },
      error: () => { this.roleDropdown = []; }
    });
  }

  private getDropdownText(list: any[], value: any): string {
    const v = `${value ?? ''}`;
    const item = (list || []).find((x: any) => `${x?.value}` === v);
    return item?.text || '';
  }

  private toDisplayDate(value: any): string {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const day = `${d.getDate()}`.padStart(2, '0');
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  private todayDisplay(): string {
    return this.toDisplayDate(new Date());
  }
}
