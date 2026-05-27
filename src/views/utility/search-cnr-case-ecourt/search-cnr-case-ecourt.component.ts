import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../shared/services/api.service';
import { NotificationService } from '../../shared/services/notification.service';
import { UrlService } from '../../shared/services/url.service';
import constants from '../../shared/utils/constants';

@Component({
  selector: 'app-search-cnr-case-e-court',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './search-cnr-case-ecourt.component.html',
  styleUrl: './search-cnr-case-ecourt.component.css'
})
export class SearchCnrCaseECourtComponent {
  private readonly STORAGE_KEY = 'utility:cnr_ecourt_details';
  private readonly CNR_REGEX = /^[A-Za-z]{4}\d{12}$/;

  api = inject(ApiService);
  url = inject(UrlService);
  notify = inject(NotificationService);
  router = inject(Router);

  form: FormGroup = new FormGroup({
    cnr: new FormControl('', [Validators.required]),
  });

  search(): void {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.value.cnr;
    const cnr = String(raw ?? '').trim().toUpperCase();
    if (cnr !== raw) this.form.patchValue({ cnr }, { emitEvent: false });

    if (!this.CNR_REGEX.test(cnr)) {
      this.notify.showNotification('error', 'Invalid CNR format. Example: RJAL0200XXXXX016');
      return;
    }

    this.api.get(this.url.searchCaseByCNRECourt(cnr)).subscribe({
      next: (res: any) => this.handleResponse(res, cnr),
      error: () => this.notify.showNotification('error', constants.apiError)
    });
  }

  private handleResponse(res: any, cnr: string): void {
    const payload = res?.data?.data;
    const apiError = payload?.Error;

    if (res?.status && payload && !apiError) {
      try {
        sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify({ fetchedAt: Date.now(), cnr, data: payload }));
      } catch {}
      this.notify.showNotification('success', 'Success');
      this.router.navigateByUrl('/utility/search-cnr-case-ecourt/details');
      return;
    }

    const message =
      String(apiError ?? res?.data?.message ?? res?.message ?? 'Invalid CNR').trim() || 'Invalid CNR';
    this.notify.showNotification('error', message);
  }
}

