import { CommonModule, DatePipe } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ECourtCaseTypePopupComponent } from './e-court-case-type-popup.component';

@Component({
  selector: 'app-e-court-cnr-search',
  standalone: true,
  imports: [DatePipe , CommonModule],
  templateUrl: './e-court-cnr-search.component.html',
  styleUrl: './e-court-cnr-search.component.css'
})
export class ECourtCnrSearchComponent implements OnInit{

  cnrSearchResult : any
  acts : any[] = [];
  historyOfCaseHearing : any[] = [];
  constructor(
    private dialog: MatDialog,
    private dialogRef: MatDialogRef<ECourtCnrSearchComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ){
    this.dialogRef.disableClose = true;
    this.dialogRef.addPanelClass('e-court-dialog-panel');
  }


  ngOnInit(): void {
    this.cnrSearchResult = this.data;

    if (this.isFirDetailsMissing(this.cnrSearchResult)) {
      const type_name = this.cnrSearchResult?.type_name ?? '--';
      const cnr = this.cnrSearchResult?.cino ?? '';

      this.dialogRef.close();
      setTimeout(() => {
        this.dialog.open(ECourtCaseTypePopupComponent, {
          width: '520px',
          maxWidth: '95dvw',
          data: { type_name, cnr }
        });
      });
      return;
    }

    if (this.cnrSearchResult?.acts) {
      this.acts = Object.keys(this.cnrSearchResult.acts).map(key => this.cnrSearchResult.acts[key]);
    }

    if (this.cnrSearchResult?.historyofcasehearing) {
      this.historyOfCaseHearing = Object.keys(this.cnrSearchResult.historyofcasehearing).map(
        key => this.cnrSearchResult.historyofcasehearing[key]
      );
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

  private isFirDetailsMissing(result: any): boolean {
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
    if (Number.isNaN(date.getTime())) {
      return value;
    }

    const day = `${date.getDate()}`.padStart(2, '0');
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  useFirDetails(): void {
    this.dialogRef.close({
      action: 'use_fir_details',
      police_station: this.cnrSearchResult?.police_station ?? null,
      fir_no: this.cnrSearchResult?.fir_no ?? null,
      fir_year: this.cnrSearchResult?.fir_year ?? null
    });
  }
}
