///// SSO use Start  ////// 
import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../shared/services/api.service';
import { SidenavService } from '../shared/services/sidenav.service';
import { UrlService } from '../shared/services/url.service';
import { SessionContextService } from '../shared/services/session-context.service';
import { SelecrRoleButtonComponent } from './selecr-role-button/selecr-role-button.component';
import { RoleAdditionalChargeDetailsDialogComponent } from './role-additional-charge-details-dialog/role-additional-charge-details-dialog.component';
import constants from '../shared/utils/constants';

@Component({
  selector: 'app-role-selection',
  standalone: true,
  imports: [AgGridAngular],
  templateUrl: './role-selection.component.html',
  styleUrl: './role-selection.component.css'
})
export class RoleSelectionComponent {
  @ViewChild('redirectBackToSSO', { static: false })
  redirectBackToSSO!: ElementRef<HTMLFormElement>;

  // ===================== STATE =====================
  rowData:      any[]  = history.state?.userLists || [{ roleName: 'SA' }];
  totalRecords: number = this.rowData?.length;
  pageSize:     number = 10;
  currentPage:  number = 1;
  ip:           string = '';

  // ===================== GRID COLUMNS =====================
  colDefs: ColDef[] = [
    {
      field:       'srNo',
      headerName:  'Sr No',
      sortable:    false,
      valueGetter: 'node.rowIndex + 1',
      width:       80
    },
    {
      field:       '',
      headerName:  'Role Name',
      autoHeight:  true,
      width:       190,
      filter:      false,
      valueGetter: (e: any) => e.data?.loginUserData?.roleName,
      cellRenderer: (e: any) => {
        const roleName = e.data?.loginUserData?.roleName ?? '-';
        const raw = e.data?.isAdditionalCharge ?? e.data?.loginUserData?.isAdditionalCharge ?? e.data?.IsAdditionalCharge ?? e.data?.loginUserData?.IsAdditionalCharge;
        const normalized = String(raw ?? '').trim().toLowerCase();
        const isAdditional = raw === true || raw === 1 || normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'y';
        const additionalCharge = e.data?.loginUserData?.additionalCharge ?? e.data?.additionalCharge ?? e.data?.loginUserData?.AdditionalCharge ?? e.data?.AdditionalCharge ?? 'Additional Charge';

        if (!isAdditional) {
          return `<div style="line-height:1.45; padding: 4px 0;">
                    <p style="margin:0; font-weight:600; color:#1f2937;">${roleName}</p>
                  </div>`;
        }

        return `<div style="line-height:1.45; padding: 4px 0;">
                  <p style="margin:0; font-weight:600; color:#1f2937;">${roleName}</p>
                  <div style="display:flex; align-items:center; gap:8px; margin-top:2px;">
                    <span style="color:#92400e; font-size:12px; font-weight:700;">(${additionalCharge})</span>
                    <button type="button" class="order-view-btn" data-ac="view" title="View Additional Charge Details" aria-label="View Additional Charge Details">
                      <i class="fa-solid fa-eye" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>`;
      },
      onCellClicked: (params: any) => {
        const target = (params?.event?.target as HTMLElement | null);
        const action = target?.closest('button')?.getAttribute('data-ac') || '';
        if (action !== 'view') return;
        this.openAdditionalChargeDetails(params?.data);
      }
    },
    {
      field:       '',
      headerName:  'Name',
      width:       190,
      autoHeight:  true,
      filter:      false,
      valueGetter: (e: any) => e.data?.loginUserData?.name
    },
     {
      field:       '',
      headerName:  'Designation Name',
      minWidth:    180,
      flex:        1,
      autoHeight:  true,
      filter:      false,
      valueGetter: (e: any) => e.data?.loginUserData?.designationName|| e.data?.loginUserData?.designationNameHindi     
    },
    {
      field:       '',
      headerName:  'District Name',
      width:       190,
      filter:      false,
      autoHeight:  true,
      valueGetter: (e: any) => e.data?.loginUserData?.districtName || e.data?.loginUserData?.districtNameHindi    
    },
    // {
    //   field:       '',
    //   headerName:  'Department Name',
    //   minWidth:    190,
    //   flex:        1,
    //   autoHeight:  true,
    //   filter:      false,
    //   valueGetter: (e: any) => e.data?.loginUserData?.departmentName
    // },
    // {
    //   field:       '',
    //   headerName:  'HoD/Unit Name',
    //   width:       180,
    //   filter:      false,
    //   autoHeight:  true,
    //   valueGetter: (e: any) => e.data?.loginUserData?.unitName
    // },
    {
      field:       '',
      headerName:  'Office Name',
      autoHeight:  true,
      filter:      false,
      valueGetter: (e: any) => e.data?.loginUserData?.officeName
    },
    {
      field:              'action',
      headerName:         'Action',
      width:              130,
      cellRenderer:       SelecrRoleButtonComponent,
      cellRendererParams: {
        clicked: (field: any) => { this.loginLogs(field); }
      }
    },
  ];

  // ===================== CONSTRUCTOR =====================
  constructor(
    private sideNavService: SidenavService,
    private api:            ApiService,
    private urls:           UrlService,
    private sessionContext: SessionContextService,
    private router:         Router,
    private dialog:         MatDialog
  ) {
    const roles: any = localStorage.getItem('roles');
    this.ip = history.state?.ipaddress;

    if (!this.rowData) {
      this.rowData = JSON.parse(roles);
    }

    if (!this.rowData?.length) {
      localStorage.setItem('ifrnp', JSON.stringify(true));
      return;
    }

    if (this.rowData.length === 1) {
      this.loginLogs(this.rowData[0]);
    }
  }

  // ===================== ACTIONS =====================
  loginLogs(e: any): void {
    this.api.setToken(e?.authToken);
    const token: any = e?.authToken;
    this.api.post(`${this.urls.getLoginLogs()}?Token=${encodeURIComponent(token)}`).subscribe({
      next: (_res: any) => {
        localStorage.setItem('roleId', JSON.stringify({ roleId: e?.roleId, roleName: e?.loginUserData?.roleName }));
        localStorage.setItem('roles', JSON.stringify(e));
        localStorage.setItem('ia',    JSON.stringify(this.ip));
        this.sessionContext.setSelectedRole(e);
        this.api.setToken(e?.authToken);
        this.sideNavService.setNavItems({ roleId: e?.roleId, roleName: e?.loginUserData?.roleName });
        this.router.navigateByUrl('/');
      },
      error: (_err: Error) => { /* handled by interceptor */ }
    });
  }

  backToSso(): void {
    this.redirectBackToSSO.nativeElement.action = constants?.backTOSSO;
    this.sessionContext.clear();
    localStorage.clear();
    this.redirectBackToSSO.nativeElement.submit();
  }

  private isTruthy(value: unknown): boolean {
    const normalized = String(value ?? '').trim().toLowerCase();
    return value === true || value === 1 || normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'y';
  }

  openAdditionalChargeDetails(row: any): void {
    if (!row) return;
    const raw = row?.isAdditionalCharge ?? row?.loginUserData?.isAdditionalCharge ?? row?.IsAdditionalCharge ?? row?.loginUserData?.IsAdditionalCharge;
    if (!this.isTruthy(raw)) return;
    const dataRow = row?.loginUserData ? row.loginUserData : row;
    this.dialog.open(RoleAdditionalChargeDetailsDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      panelClass: 'additional-charge-order-details-dialog-panel',
      data: { row: dataRow }
    });
  }
}
