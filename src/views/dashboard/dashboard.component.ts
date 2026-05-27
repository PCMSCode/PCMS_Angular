import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { TranslateModule } from '@ngx-translate/core';
import { NotificationService } from '../shared/services/notification.service';
import { DropdownListInterface } from '../shared/model/shared.model';
import { DoughnutChartComponent } from './doughnut-chart.component';
import constants from '../shared/utils/constants';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApiService } from '../shared/services/api.service';
import { UrlService } from '../shared/services/url.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    FormsModule,
    CommonModule,
    DoughnutChartComponent,
    TranslateModule,
    NgSelectModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  animations: [
    trigger('onOff', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)', opacity: 0 }),
        animate('500ms ease-out', style({ transform: 'translateY(0%)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('500ms ease-out', style({ transform: 'translateY(-100%)', opacity: 0 }))
      ])
    ])
  ]
})
export class DashboardComponent implements OnInit {

  // ===================== STATE =====================
  roleId:                number  = 0;
  mainPerformaSearchType: string = 'Main Party';
  isDashboardSearched:   boolean = false;
  selectedReport:        string | number = '';
  showDashboardFilters:  boolean = false;
  showCharts:            boolean = false;
  showPendingReports:    boolean = false;
  currentHearingTab:     number  = 0;

  // ===================== DROPDOWNS =====================
  divisionDropdown: DropdownListInterface[] = [];
  districtDropdown: DropdownListInterface[] = [];
  officeDropdown: DropdownListInterface[] = [];
  courtDropdown: DropdownListInterface[] = [];
  thanaDropdown: DropdownListInterface[] = [];

  // ===================== DASHBOARD DATA =====================
  dashboardDetails: any = {
    casePriorityWiseData: { Red: '40927', Orange: '90862', Green: '209784' },
    caseCourtWiseData:    { DIstrictCourt: '35475', NationalGreenTribunalCourt: 167, TribunalCourts: 4452, OtherThanDistrictCourts: 18644 }
  };

  // ===================== FILTER FORM =====================
  dashboardFilterForm: FormGroup = new FormGroup({
    division: new FormControl(null),
    district: new FormControl(null),
    office: new FormControl(null),
    court: new FormControl(null),
    thana: new FormControl(null)
  });

  notify = inject(NotificationService);
  api = inject(ApiService);
  url = inject(UrlService);

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.getDivisionDropdown();
    this.getThanaDropdown();
  }

  getDivisionDropdown(): void {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next: (res: any) => { this.divisionDropdown = res.data || []; },
      error: () => { this.divisionDropdown = []; }
    });
  }

  getThanaDropdown(): void {
    this.api.get(this.url.getPoliceStationDropdownall()).subscribe({
      next: (res: any) => {
        this.thanaDropdown = (res.data || []).map((item: any) => ({
          ...item,
          text: `${item.text} (${item.value})`
        }));
      },
      error: () => { this.thanaDropdown = []; }
    });
  }

  onDivisionChange(): void {
    this.dashboardFilterForm.controls['district'].reset();
    this.dashboardFilterForm.controls['office'].reset();
    this.dashboardFilterForm.controls['court'].reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];

    const divisionId = Number(this.dashboardFilterForm.value.division ?? 0) || 0;
    if (!divisionId) return;

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next: (res: any) => { this.districtDropdown = res.data || []; },
      error: () => { this.districtDropdown = []; }
    });
  }

  onDistrictChange(): void {
    this.dashboardFilterForm.controls['office'].reset();
    this.dashboardFilterForm.controls['court'].reset();
    this.officeDropdown = [];
    this.courtDropdown = [];

    const districtId = Number(this.dashboardFilterForm.value.district ?? 0) || 0;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next: (res: any) => { this.officeDropdown = res.data || []; },
      error: () => { this.officeDropdown = []; }
    });
  }

  onOfficeChange(): void {
    this.dashboardFilterForm.controls['court'].reset();
    this.courtDropdown = [];

    const officeId = Number(this.dashboardFilterForm.value.office ?? 0) || 0;
    if (!officeId) return;

    this.api.get(this.url.getCourtNamesByOfficeIdDropdown(), { OfficeId: officeId }).subscribe({
      next: (res: any) => { this.courtDropdown = res.data || []; },
      error: () => { this.courtDropdown = []; }
    });
  }

  // ===================== FILTER TOGGLE =====================
  toggleDashFilters() {
    this.showDashboardFilters = !this.showDashboardFilters;
  }

  // ===================== REPORT =====================
  openReport() {
    if (!this.selectedReport) {
      this.notify.showNotification('info', constants.noReportSelected);
      return;
    }
  }

  // ===================== SEARCH =====================
  searchDashBoardDetails() {
    this.isDashboardSearched = true;
  }

  // ===================== CHARTS TOGGLE =====================
  toggleCharts() {
    this.showCharts = !this.showCharts;
    if (this.showCharts) {
      setTimeout(() => {
        const element = document.getElementById('charts');
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth', left: 0 });
    }
  }

  // ===================== TEMPLATE HELPERS =====================
  get hasDivision(): boolean {
    return !!this.dashboardFilterForm.value.division;
  }

  get hasDistrict(): boolean {
    return !!this.dashboardFilterForm.value.district;
  }

  get hasOffice(): boolean {
    return !!this.dashboardFilterForm.value.office;
  }
}
