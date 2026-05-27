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
  selector: 'app-daily-task-status',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgSelectModule, AgGridAngular, DatePickerComponent],
  templateUrl: './daily-task-status.component.html',
  styleUrl: './daily-task-status.component.css',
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
export class DailyTaskStatusComponent implements OnInit {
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

  divisionDropdown: DropdownListInterface[] = [];
  districtDropdown: DropdownListInterface[] = [];
  officeDropdown: DropdownListInterface[] = [];

  filterForm: FormGroup = new FormGroup({
    division: new FormControl(null),
    district: new FormControl(null),
    office: new FormControl(null),
    date: new FormControl(null),
  });

  gridColDef: ColDef[] = [
    { field: 'RowID', headerName: 'Sr. No.', width: 90, pinned: 'left', sortable: false },
    { field: 'DivisionDistrict', headerName: 'Division/District', flex: 1, filter: false, wrapHeaderText: true, autoHeaderHeight: true, cellStyle: { whiteSpace: 'normal' }, autoHeight: true },
    { field: 'Office', headerName: 'Office', flex: 1, filter: false, wrapHeaderText: true, autoHeaderHeight: true, cellStyle: { whiteSpace: 'normal' }, autoHeight: true },
    { field: 'UserNameSSOID', headerName: 'Username/SSOID', flex: 1, filter: false },
    { field: 'DirEntry', headerName: 'DirEntry', width: 120, filter: false },
    { field: 'FR', headerName: 'FR', width: 100, filter: false },
    { field: 'Witness', headerName: 'Witness', width: 120, filter: false },
    { field: 'Appeal', headerName: 'Appeal', width: 120, filter: false },
  ];

  fullData: any[] = [];
  rowData: any[] = [];

  pageSize: number = 10;
  currentPage: number = 1;
  totalRecords: number = 0;

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize) || 1;
  }

  ngOnInit(): void {
    this.getDivisions();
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

  onDivisionChange(): void {
    this.filterForm.controls['district'].reset();
    this.filterForm.controls['office'].reset();
    this.districtDropdown = [];
    this.officeDropdown = [];

    const divisionId = Number(this.filterForm.value.division ?? 0) || 0;
    if (!divisionId) return;

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next: (res: any) => { this.districtDropdown = res?.data || []; },
      error: () => { this.districtDropdown = []; }
    });
  }

  onDistrictChange(): void {
    this.filterForm.controls['office'].reset();
    this.officeDropdown = [];

    const districtId = Number(this.filterForm.value.district ?? 0) || 0;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next: (res: any) => { this.officeDropdown = res?.data || []; },
      error: () => { this.officeDropdown = []; }
    });
  }

  reset(): void {
    this.filterForm.reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.search();
  }

  search(): void {
    this.currentPage = 1;
    const f = this.filterForm.value;
    const divisionText = this.getDropdownText(this.divisionDropdown, f.division) || '—';
    const districtText = this.getDropdownText(this.districtDropdown, f.district) || '—';
    const officeText = this.getDropdownText(this.officeDropdown, f.office) || '—';
    const dd = `${divisionText} / ${districtText}`;

    this.fullData = Array.from({ length: 12 }).map((_, i) => ({
      RowID: i + 1,
      DivisionDistrict: dd,
      Office: officeText,
      UserNameSSOID: `User ${i + 1} / RTSP.TEST`,
      DirEntry: this.rand(0, 6),
      FR: this.rand(0, 6),
      Witness: this.rand(0, 6),
      Appeal: this.rand(0, 6),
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
    const worksheetName = 'Daily Task Status';
    const columnHeaders: Record<string, string> = {
      RowID: 'Sr. No.',
      DivisionDistrict: 'Division/District',
      Office: 'Office',
      UserNameSSOID: 'Username/SSOID',
      DirEntry: 'DirEntry',
      FR: 'FR',
      Witness: 'Witness',
      Appeal: 'Appeal',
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
      'Daily Task Status',
      `( As on ${formattedDate || ''} )`
    ];

    const columns = [
      { header: 'Sr. No.', dataKey: 'RowID' },
      { header: 'Division/District', dataKey: 'DivisionDistrict' },
      { header: 'Office', dataKey: 'Office' },
      { header: 'Username/SSOID', dataKey: 'UserNameSSOID' },
      { header: 'DirEntry', dataKey: 'DirEntry' },
      { header: 'FR', dataKey: 'FR' },
      { header: 'Witness', dataKey: 'Witness' },
      { header: 'Appeal', dataKey: 'Appeal' },
    ];

    this.xlsx.exportAllJsonPDF(headers, columns, this.fullData, 'Daily_Task_Status');
  }

  private getDivisions(): void {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next: (res: any) => { this.divisionDropdown = res?.data || []; },
      error: () => { this.divisionDropdown = []; }
    });
  }

  private rand(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private getDropdownText(list: any[], value: any): string {
    const v = `${value ?? ''}`;
    const item = (list || []).find((x: any) => `${x?.value}` === v);
    return item?.text || '';
  }
}
