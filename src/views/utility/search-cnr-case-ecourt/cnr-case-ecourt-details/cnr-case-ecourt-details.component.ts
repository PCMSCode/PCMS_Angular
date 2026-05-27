import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-cnr-case-e-court-details',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './cnr-case-ecourt-details.component.html',
  styleUrl: './cnr-case-ecourt-details.component.css'
})
export class CnrCaseECourtDetailsComponent implements OnInit {
  private readonly STORAGE_KEY = 'utility:cnr_ecourt_details';

  router = inject(Router);
  notify = inject(NotificationService);

  cnrSearchResult: any = null;
  acts: any[] = [];
  historyOfCaseHearing: any[] = [];

  ngOnInit(): void {
    const payload = this.readPayload();
    if (!payload?.data) {
      this.notify.showNotification('info', 'No e-Court data found. Please search again.');
      this.router.navigateByUrl('/utility/search-cnr-case-ecourt');
      return;
    }

    this.cnrSearchResult = payload.data;
    if (this.cnrSearchResult?.acts) {
      this.acts = Object.keys(this.cnrSearchResult.acts).map(key => this.cnrSearchResult.acts[key]);
    }
    if (this.cnrSearchResult?.historyofcasehearing) {
      this.historyOfCaseHearing = Object.keys(this.cnrSearchResult.historyofcasehearing).map(
        key => this.cnrSearchResult.historyofcasehearing[key]
      );
    }
  }

  back(): void {
    this.router.navigateByUrl('/utility/search-cnr-case-ecourt');
  }

  private readPayload(): any {
    try {
      const raw = sessionStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private isNullish(value: any): boolean {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') {
      const v = value.trim().toLowerCase();
      return v === '' || v === 'null' || v === 'undefined';
    }
    return false;
  }

  get isFirDetailsMissing(): boolean {
    const result = this.cnrSearchResult;
    if (!result) return true;
    return (
      this.isNullish(result?.police_station) &&
      this.isNullish(result?.fir_no) &&
      this.isNullish(result?.fir_year)
    );
  }

  get registrationNumber(): string {
    const regNo = this.cnrSearchResult?.reg_no ?? '--';
    const regYear = this.cnrSearchResult?.reg_year ?? '--';
    return `${regNo}/${regYear}`;
  }

  get filingNumber(): string {
    const filingNo = this.cnrSearchResult?.fil_no ?? '--';
    const filingYear = this.cnrSearchResult?.fil_year ?? '--';
    return `${filingNo}/${filingYear}`;
  }

  get courtAndJudge(): string {
    const courtNo = this.cnrSearchResult?.court_no ?? '--';
    const judge = this.cnrSearchResult?.desgname ?? '--';
    return `${courtNo}-${judge}`;
  }

  getHistoryRegistrationNo(history: any): string {
    const regNo = history?.reg_no ?? this.cnrSearchResult?.reg_no ?? '--';
    const regYear = history?.reg_year ?? this.cnrSearchResult?.reg_year ?? '--';
    return `${regNo}/${regYear}`;
  }

  getHistoryJudge(history: any): string {
    return (
      history?.judge_name ??
      history?.judge ??
      history?.desgname ??
      history?.court_no_judge ??
      '--'
    );
  }

  getHistoryBusinessOnDate(history: any): any {
    return history?.business_on_date ?? history?.business_date ?? history?.businessOnDate ?? '--';
  }

  getHistoryHearingDate(history: any): any {
    return history?.hearing_date ?? history?.hearingDate ?? history?.next_hearing_date ?? '--';
  }

  getHistoryPurpose(history: any): string {
    return (
      history?.purpose_of_hearing ??
      history?.purpose_of_listing ??
      history?.purpose_name ??
      history?.purpose ??
      '--'
    );
  }

  formatDisplayDate(value: any): string {
    if (!value) return '--';
    if (value === 'Next Date Not Given') return value;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    const day = `${date.getDate()}`.padStart(2, '0');
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }
}

