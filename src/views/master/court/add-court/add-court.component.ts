import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { DropdownListInterface } from '../../../shared/model/shared.model';
import { ApiService } from '../../../shared/services/api.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { UrlService } from '../../../shared/services/url.service';
import { WordsRestrictService } from '../../../shared/services/words-restrict.service';
import constants from '../../../shared/utils/constants';
import { safeTextValidator } from '../../../shared/utils/form-validators';

@Component({
  selector: 'app-add-court',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgSelectModule,
    CommonModule
  ],
  templateUrl: './add-court.component.html',
  styleUrl: './add-court.component.css'
})
export class AddCourtComponent {

  editCourt: any;
  divisionDropdown: DropdownListInterface[] = [];
  districtDropdown: DropdownListInterface[] = [];
  officeDropdown: DropdownListInterface[] = [];

  // ===================== FORM =====================
  addCourtForm: FormGroup = new FormGroup({
    courtEng: new FormControl(null, [Validators.required]),
    courtHin: new FormControl('',   [Validators.required, safeTextValidator()]),
    division: new FormControl(null, [Validators.required]),
    district: new FormControl(null),
    office: new FormControl(null, [Validators.required])
  });

  constructor(
    public restrictChar: WordsRestrictService,
    private notify:  NotificationService,
    private api:     ApiService,
    private url:     UrlService,
    private _router: Router
  ) {}

  // ===================== LIFECYCLE =====================
  ngOnInit(): void {
    this.editCourt = history.state?.court;
    this.getDivisionDropdown();

    if (this.editCourt) {
      this.addCourtForm.patchValue({
        courtEng: this.editCourt?.JCourtEng   || '',
        courtHin: this.editCourt?.JCourtHindi || '',
        division: this.editCourt?.DivisionId  || null,
        district: this.editCourt?.DistrictId  || null,
        office: this.editCourt?.OfficeId || null
      });

      if (this.addCourtForm.value.division) {
        this.getDistrictDropdown('init');
      }
    }
  }

  // ===================== COMPARE FN =====================
  compareWithFunc(a: any, b: any): boolean {
    return a?.['value'] ? a['value'] == b : false;
  }

  // ===================== DROPDOWNS =====================
  getDivisionDropdown() {
    this.api.post(this.url.getDivisionDropdown()).subscribe({
      next:  (res: any) => { this.divisionDropdown = res.data; },
      error: () => {}
    });
  }

  getDistrictDropdown(ifInit?: string) {
    if (!ifInit) {
      this.addCourtForm.controls['district'].reset();
      this.addCourtForm.controls['office'].reset();
    }

    if (!this.addCourtForm.value.division) {
      this.districtDropdown = [];
      this.officeDropdown = [];
      return;
    }

    const reqParam = {
      DivisionId: this.addCourtForm.value.division
    };

    this.api.get(this.url.getDistrictDropDown(), reqParam).subscribe({
      next:  (res: any) => {
        this.districtDropdown = res.data;
        if (ifInit && this.addCourtForm.value.district) {
          this.getOfficeDropdown('init');
        }
      },
      error: () => {}
    });
  }

  getOfficeDropdown(ifInit?: string) {
    if (!ifInit) {
      this.addCourtForm.controls['office'].reset();
    }

    if (!this.addCourtForm.value.district) {
      this.officeDropdown = [];
      return;
    }

    const reqParam = {
      DistrictId: this.addCourtForm.value.district
    };

    this.api.get(this.url.getOfficesByDistrictIdDropdown(), reqParam).subscribe({
      next: (res: any) => {
        this.officeDropdown = res.data || [];
      },
      error: () => {}
    });
  }

  // ===================== SAVE =====================
 onSave() {
  if (!this.addCourtForm.valid) {
    this.addCourtForm.markAllAsTouched();
    return;
  }

  const reqParam = {
    data: {
      // ✅ FIXED HERE
      jCourtId: this.editCourt?.JCourtId || 0,

      jCourtCode:  0,
      jCourtEng:   this.addCourtForm.value.courtEng || '',
      jCourtHindi: this.addCourtForm.value.courtHin || '',
      divisionId:  this.addCourtForm.value.division || 0,
      districtId:  this.addCourtForm.value.district || 0,
      officeId:    this.addCourtForm.value.office || 0,
      isActive:    true,
      createdBy:   0,
      updatedBy:   0
    }
  };

  this.api.post(this.url.addEditCourt(), reqParam).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.notify.showNotification('success', res.msg || res.message);
        window.scrollTo(0, 0);
        this._router.navigateByUrl('master/court');
      } else {
        this.notify.showNotification('error', res.message);
      }
    },
    error: () => {
      this.notify.showNotification('error', constants.apiError);
      window.scrollTo(0, 0);
    }
  });
}
  // ===================== CANCEL =====================
  onCancel() {
    this._router.navigateByUrl('master/court');
  }
}
