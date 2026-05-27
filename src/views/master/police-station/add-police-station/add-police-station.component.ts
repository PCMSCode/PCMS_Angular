import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { DropdownListInterface } from '../../../shared/model/shared.model';
import { ApiService } from '../../../shared/services/api.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { UrlService } from '../../../shared/services/url.service';
import { WordsRestrictService } from '../../../shared/services/words-restrict.service';
import constants from '../../../shared/utils/constants';

@Component({
  selector: 'app-add-police-station',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgSelectModule,
    CommonModule
  ],
  templateUrl: './add-police-station.component.html',
  styleUrl: './add-police-station.component.css'
})
export class AddPoliceStationComponent {
  editPoliceStation: any;
  divisionDropdown: DropdownListInterface[] = [];
  districtDropdown: DropdownListInterface[] = [];
  officeDropdown: DropdownListInterface[] = [];
  courtDropdown: DropdownListInterface[] = [];
  policeCircleDropdown: DropdownListInterface[] = [];

  addPoliceStationForm: FormGroup = new FormGroup({
    stationEng: new FormControl(null, [Validators.required]),
    stationHin: new FormControl(''),
    division: new FormControl(null, [Validators.required]),
    district: new FormControl(null, [Validators.required]),
    office: new FormControl(null, [Validators.required]),
    court: new FormControl(null, [Validators.required]),
    policeCircle: new FormControl(null, [Validators.required]),
    policeStationCode: new FormControl({ value: '', disabled: true })
  });

  constructor(
    public restrictChar: WordsRestrictService,
    private notify: NotificationService,
    private api: ApiService,
    private url: UrlService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.editPoliceStation = history.state?.policeStation;
    this.getDivisionDropdown();
    this.getPoliceCircleDropdown();

    if (this.editPoliceStation) {
      this.addPoliceStationForm.patchValue({
        stationEng: this.getRecordValue(this.editPoliceStation, 'StationNameEng', 'PStationNameEng') || '',
        stationHin: this.getRecordValue(this.editPoliceStation, 'StationNameHindi', 'StationNameHin', 'PStationNameHindi') || '',
        division: this.toSelectValue(this.getRecordValue(this.editPoliceStation, 'DivisionId', 'divisionId')),
        district: this.toSelectValue(this.getRecordValue(this.editPoliceStation, 'DistrictId', 'districtId')),
        office: this.toSelectValue(this.getRecordValue(this.editPoliceStation, 'OfficeId', 'officeId')),
        court: this.toSelectValue(this.getRecordValue(this.editPoliceStation, 'CourtId', 'courtId')),
        policeCircle: this.toSelectValue(this.getRecordValue(this.editPoliceStation, 'PCId', 'PcId', 'pcId', 'CircleId')),
        policeStationCode: this.getRecordValue(this.editPoliceStation, 'PsCode', 'PSCode', 'PStationCode') ?? ''
      });

      // Edit mode: Police Circle should be readonly (auto-filled from data)
      this.addPoliceStationForm.controls['policeCircle'].disable({ emitEvent: false });

      if (this.addPoliceStationForm.value.division) {
        this.getDistrictDropdown('init');
      }
    }
  }

  private getRecordValue(record: any, ...keys: string[]): any {
    if (!record) return null;
    for (const key of keys) {
      if (record?.[key] !== undefined) return record[key];
    }
    const recordKeys = Object.keys(record || {});
    for (const key of keys) {
      const matched = recordKeys.find((recordKey) => recordKey.toLowerCase() === key.toLowerCase());
      if (matched && record?.[matched] !== undefined) return record[matched];
    }
    return null;
  }

  private toSelectValue(id: any): string | null {
    if (id === null || id === undefined || id === '') return null;
    return String(Number(id));
  }

  compareWithFunc(a: any, b: any): boolean {
    return a?.['value'] ? a['value'] == b : false;
  }

  getDivisionDropdown() {
    this.api.get(this.url.getDivisionAuthDropdown()).subscribe({
      next: (res: any) => { this.divisionDropdown = res.data || []; },
      error: () => { this.divisionDropdown = []; }
    });
  }

  getDistrictDropdown(ifInit?: string) {
    if (!ifInit) {
      this.addPoliceStationForm.controls['district'].reset();
      this.addPoliceStationForm.controls['office'].reset();
      this.addPoliceStationForm.controls['court'].reset();
    }

    this.districtDropdown = [];
    this.officeDropdown = [];
    this.courtDropdown = [];

    const divisionId = this.addPoliceStationForm.value.division;
    if (!divisionId) return;

    this.api.get(this.url.getDistrictAuthDropdown(), { DivisionId: divisionId }).subscribe({
      next: (res: any) => {
        this.districtDropdown = res.data || [];
        if (ifInit && this.addPoliceStationForm.value.district) {
          this.getOfficeDropdown('init');
        }
      },
      error: () => { this.districtDropdown = []; }
    });
  }

  getOfficeDropdown(ifInit?: string) {
    if (!ifInit) {
      this.addPoliceStationForm.controls['office'].reset();
      this.addPoliceStationForm.controls['court'].reset();
    }

    this.officeDropdown = [];
    this.courtDropdown = [];

    const districtId = this.addPoliceStationForm.value.district;
    if (!districtId) return;

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), { DistrictId: districtId }).subscribe({
      next: (res: any) => {
        this.officeDropdown = res.data || [];
        if (ifInit && this.addPoliceStationForm.value.office) {
          this.getCourtDropdown('init');
        }
      },
      error: () => { this.officeDropdown = []; }
    });
  }

  getCourtDropdown(ifInit?: string) {
    if (!ifInit) {
      this.addPoliceStationForm.controls['court'].reset();
    }

    this.courtDropdown = [];
    const officeId = this.addPoliceStationForm.value.office;
    if (!officeId) return;

    this.api.get(this.url.getCourtNamesByOfficeIdDropdown(), { OfficeId: officeId }).subscribe({
      next: (res: any) => { this.courtDropdown = res.data || []; },
      error: () => { this.courtDropdown = []; }
    });
  }

  getPoliceCircleDropdown() {
    this.api.get(this.url.getPoliceCircleDropdown()).subscribe({
      next: (res: any) => { this.policeCircleDropdown = res.data || []; },
      error: () => { this.policeCircleDropdown = []; }
    });
  }

  onSave() {
    if (!this.addPoliceStationForm.valid) {
      this.addPoliceStationForm.markAllAsTouched();
      return;
    }

    const raw = this.addPoliceStationForm.getRawValue();

    
    const reqParam = {
      PsId: Number(this.getRecordValue(this.editPoliceStation, 'PsId', 'PSId')) || 0,
      PsCode: Number(raw.policeStationCode || this.getRecordValue(this.editPoliceStation, 'PsCode', 'PSCode')) || 0,
      StationNameEng: raw.stationEng || '',
      StationNameHindi: raw.stationHin || '',
      PcId: Number(raw.policeCircle || this.getRecordValue(this.editPoliceStation, 'PcId', 'PCId')) || 0,
      DivisionId: Number(raw.division) || 0,
      DistrictId: Number(raw.district) || 0,
      OfficeId: Number(raw.office) || 0,
      CourtId: Number(raw.court) || 0
    };
    this.api.post(this.url.addEditPoliceStation(), reqParam).subscribe({
      next: (res: any) => {
        if (res?.status) {
          this.notify.showNotification('success', res?.msg || res?.message);
          this.router.navigateByUrl('master/police-station');
        } else {
          this.notify.showNotification('error', res?.msg || res?.message || constants.apiError);
        }
      },
      error: () => {
        this.notify.showNotification('error', constants.apiError);
      }
    });
  }

  onCancel() {
    this.router.navigateByUrl('master/police-station');
  }
}
