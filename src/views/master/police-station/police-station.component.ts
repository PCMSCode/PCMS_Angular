import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { MatDialog } from '@angular/material/dialog';
import { DropdownListInterface } from '../../shared/model/shared.model';
import { ApiService } from '../../shared/services/api.service';
import { NotificationService } from '../../shared/services/notification.service';
import { UrlService } from '../../shared/services/url.service';
import { XlsxService } from '../../shared/services/xlsx.service';
import { GridActionButtonComponent } from '../../shared/components/grid-action-button/grid-action-button.component';
import { ConfirmationPopUpComponent } from '../../shared/components/confirmation-pop-up/confirmation-pop-up.component';
import constants from '../../shared/utils/constants';

@Component({
  selector: 'app-police-station',
  standalone: true,
  imports: [
    AgGridAngular,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule
  ],
  templateUrl: './police-station.component.html',
  styleUrl: './police-station.component.css',
  animations: [
    trigger('slideInOut', [
      state('in',  style({ height: '*',    opacity: 1 })),
      state('out', style({ height: '0px', opacity: 0 })),
      transition('in => out', [animate('200ms ease-in-out')]),
      transition('out => in', [animate('200ms ease-in')])
    ])
  ]
})
export class PoliceStationComponent {

  api    = inject(ApiService);
  url    = inject(UrlService);
  notify = inject(NotificationService);
  excel  = inject(XlsxService);
  router = inject(Router);
  dialog = inject(MatDialog);

  // ===================== FILTER STATE =====================
  isFormCollapsed = true;
  buttonText = 'Show Filter';

  // ===================== GRID STATE =====================
  policeStationList: any[] = [];
  pageSize: number = 10;
  currentPage: number = 1;
  totalRecords: number = 0;
  colDef: ColDef[] = [];
  permissionByRole: any;

  // ===================== DROPDOWNS =====================
  divisionDropdown: DropdownListInterface[] = [];
  districtDropdown: DropdownListInterface[] = [];
  officeDropdown: DropdownListInterface[] = [];
  courtDropdown: DropdownListInterface[] = [];
  policeCircleDropdown: DropdownListInterface[] = [];

  // ===================== FILTER FORM =====================
  policeDistrictFilterForm: FormGroup = new FormGroup({
    division: new FormControl(null),
    district: new FormControl(null),
    office: new FormControl(null),
    court: new FormControl(null),
    policeCircle: new FormControl(null)
  });

  constructor(private datePipe: DatePipe) {}

  // ===================== COMPUTED =====================
  get animationState() {
    return this.isFormCollapsed ? 'out' : 'in';
  }

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize) || 1;
  }

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.createGrid();
    this.getDivisionDropdown();
    this.getPoliceCircleDropdown();
    this.getPoliceStationList();

    this.isFormCollapsed = true;
    this.updateButtonText(true);
  }

  // ===================== GRID SETUP =====================
  createGrid() {
    this.colDef = [
      {
        field: 'RowID',
        headerName: 'Sr No',
        sortable: false,
        width: 80,
        pinned: 'left'
      },
      {
        field: 'StationNameEng',
        headerName: 'Police Station English',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        flex: 1,
        filter: false
      },
      {
        field: 'StationNameHindi',
        headerName: 'Police Station Hindi',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        flex: 1,
        filter: false
      },
      {
        field: 'CircleNameEng',
        headerName: 'Police Circle',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        flex: 1,
        filter: false
      },
      {
        field: 'CourtName',
        headerName: 'Judicial Court',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellStyle: { whiteSpace: 'normal' },
        autoHeight: true,
        flex: 1,
        filter: false
      },
      {
        field: 'action',
        headerName: 'Action',
        pinned: 'right',
        width: 100,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        cellRenderer: GridActionButtonComponent,
        cellRendererParams: {
          edit: (field: any) => { this.editPoliceStation(field); },
          delete: (field: any) => { this.confirActiveDeactivePoliceStation(field); }
        }
      }
    ];
  }

  // ===================== FILTER TOGGLE =====================
  toggleForm() {
    this.isFormCollapsed = !this.isFormCollapsed;
    this.updateButtonText(this.isFormCollapsed);
    localStorage.setItem('registrationFormHidden', this.isFormCollapsed.toString());
  }

  private updateButtonText(isCollapsed: boolean) {
    this.buttonText = isCollapsed ? 'Show Filter' : 'Hide Filter';
  }

  getDivisionDropdown() {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next: (res: any) => { this.divisionDropdown = res.data || []; },
      error: () => { this.divisionDropdown = []; }
    });
  }

  getDistrictDropdown() {
    this.policeDistrictFilterForm.controls['district'].reset();
    this.policeDistrictFilterForm.controls['office'].reset();
    this.policeDistrictFilterForm.controls['court'].reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];

    const divisionId = this.policeDistrictFilterForm.value.division;
    if (!divisionId) return;

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next: (res: any) => { this.districtDropdown = res.data || []; },
      error: () => { this.districtDropdown = []; }
    });
  }

  getOfficeDropdown() {
    this.policeDistrictFilterForm.controls['office'].reset();
    this.policeDistrictFilterForm.controls['court'].reset();
    this.officeDropdown = [];
    this.courtDropdown = [];

    const districtId = this.policeDistrictFilterForm.value.district;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next: (res: any) => { this.officeDropdown = res.data || []; },
      error: () => { this.officeDropdown = []; }
    });
  }

  getCourtDropdown() {
    this.policeDistrictFilterForm.controls['court'].reset();
    this.courtDropdown = [];

    const officeId = this.policeDistrictFilterForm.value.office;
    if (!officeId) return;

    this.api.get(this.url.getCourtNamesByOfficeIdDropdown(), { OfficeId: officeId }).subscribe({
      next: (res: any) => { this.courtDropdown = res.data || []; },
      error: () => { this.courtDropdown = []; }
    });
  }

  // ===================== DROPDOWN =====================
  getPoliceCircleDropdown() {
    this.api.get(this.url.getPoliceCircleDropdown()).subscribe({
      next:  (res: any) => { this.policeCircleDropdown = res.data; },
      error: () => {}
    });
  }

  // ===================== GET LIST =====================
  getPoliceStationList() {
    const reqParam = {
      divisionId:   this.policeDistrictFilterForm.value.division || 0,
      districtId:   this.policeDistrictFilterForm.value.district || 0,
      officeId:     this.policeDistrictFilterForm.value.office || 0,
      courtId:      this.policeDistrictFilterForm.value.court || 0,
      pcId:         this.policeDistrictFilterForm.value.policeCircle || 0,
      pageNo:       this.currentPage,
      pageSize:     this.pageSize,
      sortBy:       '',
      isSortByDesc: true
    };

    this.api.post(this.url.getPoliceStationList(), reqParam).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.policeStationList = res.data;
          this.totalRecords      = res.pagination[0]?.totalRecords;
        } else {
          this.notify.showNotification('error', res.message);
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  // ===================== FILTER ACTIONS =====================
  onSearch() {
    this.currentPage = 1;
    this.getPoliceStationList();
  }

  resetFilter() {
    this.policeDistrictFilterForm.reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];
    this.getPoliceStationList();
  }

  editPoliceStation(e: any) {
    this.router.navigateByUrl('master/add-police-station', { state: { policeStation: e } });
  }

  confirActiveDeactivePoliceStation(e: any) {
    const dialogRef = this.dialog.open(ConfirmationPopUpComponent, {
      width: '350px',
      height: '170px',
      data: { msg: constants.confirmDelete }
    });

    dialogRef.afterClosed().subscribe({
      next: (res: boolean) => {
        if (res) this.activeDeactivePoliceStation(e);
      }
    });
  }

  activeDeactivePoliceStation(e: any) {
    const psId = e?.PsId ?? e?.PSId ?? e?.PStationId ?? e?.StationId ?? e?.Id ?? 0;
    if (!psId) {
      this.notify.showNotification('error', constants.apiError);
      return;
    }

    this.api.post(this.url.activeDeactivePoliceStation(psId)).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('delete', res?.message || res?.msg);
          this.getPoliceStationList();
        } else {
          this.notify.showNotification('error', res?.message || res?.msg || constants.apiError);
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  // ===================== PAGINATION =====================
  onPageSizeChanged(event: any) {
    this.pageSize    = Number(event.target.value);
    this.currentPage = 1;
    this.getPoliceStationList();
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.getPoliceStationList();
  }

  // ===================== EXPORT EXCEL =====================
  exportExcel() {
    const reqParam = {
      divisionId:   this.policeDistrictFilterForm.value.division || 0,
      districtId:   this.policeDistrictFilterForm.value.district || 0,
      officeId:     this.policeDistrictFilterForm.value.office || 0,
      courtId:      this.policeDistrictFilterForm.value.court || 0,
      pcId:         this.policeDistrictFilterForm.value.policeCircle || 0,
      pageNo:       1,
      pageSize:     999999,
      sortBy:       '',
      isSortByDesc: true
    };

    this.api.post(this.url.getPoliceStationList(), reqParam).subscribe({
      next: (res: any) => {
        if (res.status) {
          if (res.data?.length) {
            const columnHeaders: { [key: string]: string } = {
              RowID:          'Sr No',
              StationNameEng: 'Police Station',
              CircleNameEng:  'Police Circle',
              CourtName:      'Judicial Court'
            };

            const modifiedData = res.data.map((row: any) => {
              const modifiedRow: { [key: string]: any } = {};
              Object.keys(columnHeaders).forEach((key: string) => {
                if (row[key] !== undefined) {
                  modifiedRow[columnHeaders[key]] = row[key];
                }
              });
              return modifiedRow;
            });

            const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
            this.excel.exportAgGridAsExcelWithHeading(
              modifiedData,
              columnHeaders,
              'Police Station List',
              ' \n ( As on ' + formattedDate + ')'
            );
          } else {
            this.notify.showNotification('info', 'No Record To Export');
          }
        } else {
          this.notify.showNotification('error', res.message);
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  // ===================== EXPORT PDF =====================
  exportPDF() {
    const formattedDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
    const headers = [
      'Government of Rajasthan',
      'Prosecution Department',
      '(Prosecution Case Management System)',
      'Police Station List',
      '( As on ' + formattedDate + ')'
    ];

    const columns = [
      { header: 'Sr. No.',       dataKey: 'RowID' },
      { header: 'Police Station', dataKey: 'StationNameEng' },
      { header: 'Police Circle',  dataKey: 'CircleNameEng' },
      { header: 'Judicial Court', dataKey: 'CourtName' }
    ];

    this.excel.exportAllJsonPDF(headers, columns, this.policeStationList, 'Police Station List', true);
  }
}
