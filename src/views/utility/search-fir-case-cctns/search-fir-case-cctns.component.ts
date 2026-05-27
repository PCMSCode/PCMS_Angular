import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApiService } from '../../shared/services/api.service';
import { NotificationService } from '../../shared/services/notification.service';
import { UrlService } from '../../shared/services/url.service';
import { DropdownListInterface } from '../../shared/model/shared.model';
import { createYearList } from '../../shared/utils/utils';
import constants from '../../shared/utils/constants';

@Component({
  selector: 'app-search-fir-case-cctns',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './search-fir-case-cctns.component.html',
  styleUrl: './search-fir-case-cctns.component.css'
})
export class SearchFirCaseCctnsComponent implements OnInit {
  private readonly STORAGE_KEY = 'utility:cctns_fir_case_details';

  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);
  router = inject(Router);

  thanaDropdown: DropdownListInterface[] = [];
  firYearDropdown: DropdownListInterface[] = [];

  form: FormGroup = new FormGroup({
    thana: new FormControl(null, [Validators.required]),
    firNo: new FormControl('', [
      Validators.required,
      Validators.maxLength(15),
      Validators.pattern(/^[A-Za-z0-9]{1,15}$/),
    ]),
    firYear: new FormControl(null, [Validators.required]),
  });

  ngOnInit(): void {
    this.firYearDropdown = createYearList(1950);
    this.getPoliceStationDropdown();
  }

  private getPoliceStationDropdown(): void {
    this.api.get(this.url.getPoliceStationDropdownall()).subscribe({
      next: (res: any) => {
        this.thanaDropdown = (res?.data || []).map((item: any) => ({
          ...item,
          text: `${item.text} (${item.value})`
        }));
      },
      error: (err: Error) => { throw new Error(err?.message); }
    });
  }

  searchCctns(): void {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    const f = this.form.getRawValue();
    const reqParams = {
      thanaId: f.thana,
      firNo: f.firNo || '',
      firYear: f.firYear || 0
    };

    this.api.post(this.url.searchCaseByCctnslive(reqParams.thanaId, reqParams.firNo, reqParams.firYear)).subscribe({
      next: (res: any) => this.handleResponse(res),
      error: () => this.notify.showNotification('error', constants.apiError)
    });
  }

  private handleResponse(res: any): void {
    const data = res?.data;
    const firDetails = data?.firDetails;
    const dataStatus = String(data?.status ?? '').trim().toUpperCase();

    const isFirDetailsPresent =
      !!firDetails && typeof firDetails === 'object' && Object.keys(firDetails).length > 0;

    if (res?.status && data && isFirDetailsPresent && dataStatus !== 'FIR_DETAILS_NOT_FOUND') {
      try {
        sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify({ fetchedAt: Date.now(), query: this.form.value, data }));
      } catch {}
      this.notify.showNotification('success', res?.message || 'Success');
      this.router.navigateByUrl('/utility/search-fir-case-cctns/details');
      return;
    }

    const errorMessage =
      String(data?.message ?? res?.message ?? 'FIR details not found').trim() || 'FIR details not found';
    this.notify.showNotification('error', errorMessage);
  }
}

