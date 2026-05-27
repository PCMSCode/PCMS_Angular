import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, Column, GridReadyEvent, ProvidedColumnGroup } from 'ag-grid-community';

import { ApiService } from '../../shared/services/api.service';
import { NotificationService } from '../../shared/services/notification.service';
import { UrlService } from '../../shared/services/url.service';
import { XlsxService } from '../../shared/services/xlsx.service';
import { ConfirmationPopUpComponent } from '../../shared/components/confirmation-pop-up/confirmation-pop-up.component';
import { GridActionButtonComponent } from '../../shared/components/grid-action-button/grid-action-button.component';
import constants from '../../shared/utils/constants';

@Component({
  selector: 'app-fir-department',
  standalone: true,
  imports: [AgGridAngular, FormsModule],
  templateUrl: './fir-department.component.html',
  styleUrl: './fir-department.component.css'
})
export class FirDepartmentComponent {
  // ===================== GRID STATE =====================
  firDeptList: any[] = [];
  pageSize: number = 10;
  currentPage: number = 1;
  totalRecords: number = 0;
  sortColumn: string | undefined = '';
  sortBy: string = '';
  colDef: ColDef[] = [];
  permissionByRole: any;

  // ===================== COMPUTED =====================
  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize) || 1;
  }

  // ===================== CONSTRUCTOR =====================
  constructor(
    private notify: NotificationService,
    private _router: Router,
    private api: ApiService,
    private dialog: MatDialog,
    private url: UrlService,
    private excel: XlsxService,
    private datePipe: DatePipe
  ) {}

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.createGrid();
    this.getFirDeptList();
  }

  // ===================== GRID SETUP =====================
  createGrid() {
    this.colDef = [
      {
        field: 'RowID',
        headerName: 'Sr No',
        sortable: false,
        width: 80,
        pinned: 'left',
        valueGetter: (e: any) =>
          String(this.pageSize * (this.currentPage - 1) + (e.node.rowIndex + 1))
      },
      {
        field: 'FIRDeptNameEng',
        headerName: 'FIR Department Name (English)',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        flex: 1,
        autoHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        filter: false,
        valueGetter: (p: any) => p?.data?.FIRDeptNameEng ?? ''
      },
      {
        field: 'FIRDeptNameHindi',
        headerName: 'FIR Department Name (Hindi)',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        width: 320,
        filter: false,
        valueGetter: (p: any) => p?.data?.FIRDeptNameHindi ?? ''
      },
      {
        field: 'FIRDeptShortName',
        headerName: 'FIR Department Short Name',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        width: 260,
        filter: false,
        valueGetter: (p: any) => p?.data?.FIRDeptShortName ?? ''
      },
      {
        field: 'IsActive',
        headerName: 'Action',
        pinned: 'right',
        width: 120,
        cellRenderer: GridActionButtonComponent,
        cellRendererParams: {
          edit: (field: any) => {
            this.editFirDept(field);
          },
          delete: (field: any) => {
            this.confirmDeleteFirDept(field);
          },
          permission: this.permissionByRole
        }
      }
    ];
  }

  onGridReady(params: GridReadyEvent): void {}

  // ===================== GET LIST =====================
  getFirDeptList() {
    const reqParam = {
      pageNo: this.currentPage,
      pageSize: this.pageSize,
      sortBy: this.sortColumn,
      isSortByDesc: this.sortBy === '0' ? false : true
    };    

    this.api.post(this.url.getFirDepartmentList(), reqParam).subscribe({
      next: (res: any) => {
        if (res?.data) {
          this.firDeptList = res.data.map((x: any) => ({
            ...x,
            FIRDeptID: x.FIRDeptID ?? 0
          }));

          this.totalRecords = res.pagination?.[0]?.totalRecords || 0;
        } else {
          this.firDeptList = [];
          this.totalRecords = 0;
        }
      },
      error: (err: any) => {
        console.log(err);
        this.notify.showNotification('error', 'Failed to load data');
      }
    });
  }

  // ===================== SORTING =====================
  onColumnHeaderClicked(event: { column: Column | ProvidedColumnGroup }): void {
    if ('getSort' in event.column) {
      const column = event.column as Column;
      const sort = column.getSort();

      if (sort === 'asc') {
        this.sortColumn = column.getColDef().field;
        this.sortBy = '0';
        this.currentPage = 1;
        this.getFirDeptList();
      } else if (sort === 'desc') {
        this.sortColumn = column.getColDef().field;
        this.sortBy = '1';
        this.currentPage = 1;
        this.getFirDeptList();
      }
    }
  }

  // ===================== EDIT =====================
  editFirDept(e: any) {
    const payload = {
      ...e,
      FIRDeptID: e.FIRDeptID
    };

    this._router.navigateByUrl('master/add-fir-department', {
      state: { addEditFirDept: payload }
    });
  }

  // ===================== DELETE =====================
  confirmDeleteFirDept(e: any) {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      width: '350px',
      height: '170px',
      data: { msg: constants.confirmDelete }
    });

    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) this.deleteFirDept(e);
      }
    });
  }

 deleteFirDept(e: any) {
    const FIRDeptID = e.FIRDeptID;
    if (!FIRDeptID) {
      this.notify.showNotification('error', constants.apiError);
      return;
    }
    this.api.post(this.url.deleteFirDepartmentByDeptID(FIRDeptID), {}).subscribe({
      next: (res: any) => {
        this.notify.showNotification('delete', res.msg || res.message);
        window.scrollTo(0, 0);
        this.getFirDeptList();
      },
      error: (err: any) => {
        console.log(err);
        this.notify.showNotification('error', constants.apiError);
        window.scrollTo(0, 0);
      }
    });
 }



  // ===================== PAGINATION =====================
  onPageSizeChanged(event: any) {
    this.pageSize = Number(event.target.value);
    this.currentPage = 1;
    this.getFirDeptList();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.getFirDeptList();
  }

  // ===================== ADD NEW =====================
  addNewFirDept() {
    this._router.navigateByUrl('master/add-fir-department');
  }

  // ===================== EXPORT EXCEL =====================
  exportExcel() {
    const reqParam = {
      FIRDeptID: 0,
      pageNo: 1,
      pageSize: 999999,
      sortBy: '',
      isSortByDesc: true
    };

    this.api.post(this.url.getFirDepartmentList(), reqParam).subscribe({
      next: (res: any) => {
        if (res.status && res.data?.length) {
          const columnHeaders: { [key: string]: string } = {
            RowID: 'Sr No',
            FIRDeptNameEng: 'FIR Department Name (English)',
            FIRDeptNameHindi: 'FIR Department Name (Hindi)',
            FIRDeptShortName: 'FIR Department Short Name'
          };

          const modifiedData = res.data.map((row: any, index: number) => ({
            RowID: index + 1,
            FIRDeptNameEng: row.FIRDeptNameEng ?? '',
            FIRDeptNameHindi: row.FIRDeptNameHindi ?? '',
            FIRDeptShortName: row.FIRDeptShortName ?? ''
          }));

          const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');

          this.excel.exportAgGridAsExcelWithHeading(
            modifiedData,
            columnHeaders,
            'FIR Department List',
            ' \n ( As on ' + formattedDate + ')'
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
    const reqParam = {
      FIRDeptID: 0,
      pageNo: 1,
      pageSize: 999999,
      sortBy: '',
      isSortByDesc: true
    };

    this.api.post(this.url.getFirDepartmentList(), reqParam).subscribe({
      next: (res: any) => {
        if (res.status && res.data?.length) {
          const exportData = res.data.map((row: any, index: number) => ({
            RowID: index + 1,
            FIRDeptNameEng: row.FIRDeptNameEng || '',
            FIRDeptNameHindi: row.FIRDeptNameHindi || '',
            FIRDeptShortName: row.FIRDeptShortName || '',
            IsActive: row.IsActive ? 'Active' : 'Inactive'
          }));

          const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
          const headers = [
            'Government of Rajasthan',
            'Prosecution Department',
            '(Prosecution Case Management System)',
            'FIR Department List',
            '( As on ' + formattedDate + ')'
          ];

          const columns = [
            { header: 'Sr. No.', dataKey: 'RowID' },
            { header: 'FIR Dept Name (Eng)', dataKey: 'FIRDeptNameEng' },
            { header: 'FIR Dept Name (Hindi)', dataKey: 'FIRDeptNameHindi' },
            { header: 'Short Name', dataKey: 'FIRDeptShortName' },
            { header: 'Status', dataKey: 'IsActive' }
          ];

          this.excel.exportAllJsonPDF(headers, columns, exportData, 'FIR Department List', false);
          this.notify.showNotification('success', 'PDF exported successfully');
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
