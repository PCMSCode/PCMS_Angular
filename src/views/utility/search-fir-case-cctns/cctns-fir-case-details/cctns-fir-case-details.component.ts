import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '../../../shared/services/notification.service';

type Officer = { name?: string; rank?: string };

@Component({
  selector: 'app-cctns-fir-case-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cctns-fir-case-details.component.html',
  styleUrl: './cctns-fir-case-details.component.css'
})
export class CctnsFirCaseDetailsComponent implements OnInit {
  private readonly STORAGE_KEY = 'utility:cctns_fir_case_details';

  router = inject(Router);
  notify = inject(NotificationService);

  query: any = null;
  cctnsData: any = null;

  stationOfficers: any[] = [];
  chargeSheetsBasic: any[] = [];
  offences: any[] = [];
  accusedList: any[] = [];
  victimList: any[] = [];
  fileRoomDetails: any[] = [];

  ngOnInit(): void {
    const payload = this.readPayload();
    if (!payload?.data) {
      this.notify.showNotification('info', 'No CCTNS data found. Please search again.');
      this.router.navigateByUrl('/utility/search-fir-case-cctns');
      return;
    }

    this.query = payload.query ?? null;
    this.cctnsData = payload.data;
    this.buildViewModels(this.cctnsData);
  }

  back(): void {
    this.router.navigateByUrl('/utility/search-fir-case-cctns');
  }

  private readPayload(): any {
    try {
      const raw = sessionStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private buildViewModels(data: any): void {
    const fir = data?.firDetails;
    if (fir) {
      const op = this.parseOfficer(fir?.investigatingOfficer);
      this.stationOfficers = [{
        policeStationName: fir?.policeStationName || '—',
        policeStationCode: fir?.policeStationCode || '—',
        officerName: op?.name || '—',
        officerRank: op?.rank || '—',
        firNumber: fir?.firNumber || '—',
        firDate: this.toDateOnly(fir?.firDate) || '—',
      }];
    }

    const csArr = Array.isArray(data?.chargeSheetDetails) ? data.chargeSheetDetails : [];
    this.chargeSheetsBasic = csArr.map((cs: any) => {
      const o = this.parseOfficer(cs?.investigatingOfficer);
      return {
        chargeSheetNumber: cs?.chargeSheetNumber || '—',
        chargeSheetDate: this.toDateOnly(cs?.chargeSheetDate) || cs?.chargeSheetDate || '—',
        officerName: o?.name || '—',
        officerRank: o?.rank || '—',
      };
    });

    const sectionsAndActsArr = Array.isArray(data?.sectionsAndActs) ? data.sectionsAndActs : [];
    if (sectionsAndActsArr.length) {
      this.offences = sectionsAndActsArr.map((row: any) => ({
        classificationName: row?.classificationValue || row?.Classification || row?.classificationName || '—',
        actsName: row?.actValue || row?.Act || row?.actsName || '—',
        sectionsName: row?.sectionValue || row?.Section || row?.sectionsName || '—',
      }));
    } else if (csArr.length) {
      this.offences = csArr
        .filter((cs: any) => cs?.ClassificationName || cs?.ActsName || cs?.SectionsName || cs?.Classification || cs?.Act || cs?.Section)
        .map((cs: any) => ({
          classificationName: cs?.ClassificationName || cs?.Classification || '—',
          actsName: cs?.ActsName || cs?.Act || '—',
          sectionsName: cs?.SectionsName || cs?.Section || '—',
        }));
    }

    const accusedDetails = Array.isArray(data?.accusedDetails) ? data.accusedDetails : [];
    this.accusedList = accusedDetails.map((a: any) => ({
      fullName: a?.fullName?.trim() || '—',
      permanentAddress: a?.permanentAddress || '—',
      district: a?.district || '—',
      age: a?.age ?? '—',
      gender: a?.gender || '—',
      status: a?.status || '—',
      isGovtEmployee: a?.isGovernmentEmployee || 'False',
      isAbsconding: a?.isAbscondingOrNot || 'False',
      arrestBailStatus: a?.arrestBailStatus || 'False',
    }));

    const victimDetails = Array.isArray(data?.victimDetails) ? data.victimDetails : [];
    this.victimList = victimDetails.map((v: any) => ({
      fullName: v?.fullName?.trim() || '—',
      contactNumber: v?.contactNumber || '—',
      permanentAddress: v?.permanentAddress || '—',
      policeStation: v?.policeStation || '—',
      district: v?.district || '—',
      state: v?.state || '—',
    }));

    this.fileRoomDetails = Array.isArray(data?.fileRoomDetails) ? data.fileRoomDetails : [];
  }

  private parseOfficer(value: any): Officer {
    if (!value) return {};
    try {
      // API sometimes returns JSON string OR array-like JSON string
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      if (Array.isArray(parsed)) return { name: parsed?.[0]?.name, rank: parsed?.[0]?.rank };
      return { name: parsed?.name, rank: parsed?.rank };
    } catch {
      // fallback: treat as plain text
      return { name: `${value}`.trim() };
    }
  }

  private toDateOnly(value: any): string {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return `${value}`;
    const day = `${d.getDate()}`.padStart(2, '0');
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }
}

