import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { DropdownListInterface } from '../../shared/model/shared.model';
import { ApiService } from '../../shared/services/api.service';
import { UrlService } from '../../shared/services/url.service';

@Component({
  selector: 'app-report-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './report-filters.component.html',
  styleUrl: './report-filters.component.css'
})
export class ReportFiltersComponent {
  private readonly api = inject(ApiService);
  private readonly url = inject(UrlService);

  @Output() filterChange = new EventEmitter<any>();

  // ===================== FILTER STATE =====================
  isFormCollapsed = true;
  buttonText = 'Show Filter';

  roleDropdown: DropdownListInterface[] = [];
  designationDropdown: DropdownListInterface[] = [];
  divisionDropdown: DropdownListInterface[] = [];
  districtDropdown: DropdownListInterface[] = [];
  officeDropdown: DropdownListInterface[] = [];
  courtDropdown: DropdownListInterface[] = [];
  thanaDropdown: DropdownListInterface[] = [];

  filterForm: FormGroup = new FormGroup({
    role: new FormControl(null),
    designation: new FormControl(null),
    division: new FormControl(null),
    district: new FormControl(null),
    office: new FormControl(null),
    court: new FormControl(null),
    thana: new FormControl(null)
  });

  ngOnInit(): void {
    this.getRoles();
    this.getDivisions();
    this.getThanas();

    this.filterForm.valueChanges.subscribe((v) => this.filterChange.emit(v));
    this.updateButtonText(true);
  }

  toggleForm(): void {
    this.isFormCollapsed = !this.isFormCollapsed;
    this.updateButtonText(this.isFormCollapsed);
  }

  private updateButtonText(isCollapsed: boolean): void {
    this.buttonText = isCollapsed ? 'Show Filter' : 'Hide Filter';
  }

  reset(): void {
    this.filterForm.reset();
    this.designationDropdown = [];
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];
  }

  onRoleChange(): void {
    this.filterForm.controls['designation'].reset();
    this.designationDropdown = [];

    const roleId = Number(this.filterForm.value.role ?? 0) || 0;
    if (!roleId) return;

    this.api.get(this.url.getDesignationByRoleIdDropdown(), { RoleId: roleId }).subscribe({
      next: (res: any) => { this.designationDropdown = res.data || []; },
      error: () => { this.designationDropdown = []; }
    });
  }

  onDivisionChange(): void {
    this.filterForm.controls['district'].reset();
    this.filterForm.controls['office'].reset();
    this.filterForm.controls['court'].reset();
    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];

    const divisionId = Number(this.filterForm.value.division ?? 0) || 0;
    if (!divisionId) return;

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next: (res: any) => { this.districtDropdown = res.data || []; },
      error: () => { this.districtDropdown = []; }
    });
  }

  onDistrictChange(): void {
    this.filterForm.controls['office'].reset();
    this.filterForm.controls['court'].reset();
    this.officeDropdown = [];
    this.courtDropdown = [];

    const districtId = Number(this.filterForm.value.district ?? 0) || 0;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next: (res: any) => { this.officeDropdown = res.data || []; },
      error: () => { this.officeDropdown = []; }
    });
  }

  onOfficeChange(): void {
    this.filterForm.controls['court'].reset();
    this.courtDropdown = [];

    const officeId = Number(this.filterForm.value.office ?? 0) || 0;
    if (!officeId) return;

    this.api.get(this.url.getCourtNamesByOfficeIdDropdown(), { OfficeId: officeId }).subscribe({
      next: (res: any) => { this.courtDropdown = res.data || []; },
      error: () => { this.courtDropdown = []; }
    });
  }

  private getRoles(): void {
    this.api.get(this.url.getRoleAuthDropdownRole()).subscribe({
      next: (res: any) => { this.roleDropdown = res.data || []; },
      error: () => { this.roleDropdown = []; }
    });
  }

  private getDivisions(): void {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next: (res: any) => { this.divisionDropdown = res.data || []; },
      error: () => { this.divisionDropdown = []; }
    });
  }

  private getThanas(): void {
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
}
