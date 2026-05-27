import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-grid-action-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './grid-action-button.component.html',
  styleUrl: './grid-action-button.component.css'
})
export class GridActionButtonComponent implements ICellRendererAngularComp {

  Type: any;
  params: any;

  agInit(params: ICellRendererParams): void {
    this.params = params;
    this.Type = this.params.Type;
  }

  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    this.Type = this.params?.Type;
    return true;
  }

  delete() { this.params.delete(this.params.data); }
  edit()   { this.params.edit(this.params.data); }
  permissionMappingApprove() { this.params.permissionMappingApprove(this.params.data); }
  permissionMappingReject() { this.params.permissionMappingReject(this.params.data); }

  get userMapped(): number {
    const value = Number(this.params?.data?.UserMapped);
    return Number.isFinite(value) ? value : 0;
  }

  get isPending(): boolean { return this.userMapped === 0; }
  get isApproved(): boolean { return this.userMapped === 1; }
  get isRejected(): boolean { return this.userMapped === 2; }

  get canToggle(): boolean { return this.isApproved; }
  get showToggle(): boolean { return this.isApproved; }
  get showApproveReject(): boolean { return this.isPending; }

  get isToggleOn(): boolean {
    if (!this.isApproved) return false;
    return this.getActiveValue();
  }

  toggleActive(event?: MouseEvent): void {
    event?.stopPropagation();
    if (!this.canToggle) return;
    const next = !this.getActiveValue();
    this.setActiveValue(next);
    if (typeof this.params?.permissionMappingToggle === 'function') {
      this.params.permissionMappingToggle(this.params.data, next);
    }
  }

  private getActiveValue(): boolean {
    const row = this.params?.data ?? {};
    if (typeof row.IsActive === 'boolean') return row.IsActive;
    if (typeof row.IsActive === 'number') return row.IsActive === 1;
    if (typeof row.isActive === 'boolean') return row.isActive;
    if (typeof row.isActive === 'number') return row.isActive === 1;
    if (typeof row.__uiActive === 'boolean') return row.__uiActive;
    return this.isApproved;
  }

  private setActiveValue(next: boolean): void {
    const row = this.params?.data ?? {};
    if (typeof row.IsActive === 'boolean') row.IsActive = next;
    else if (typeof row.IsActive === 'number') row.IsActive = next ? 1 : 0;
    else if (typeof row.isActive === 'boolean') row.isActive = next;
    else if (typeof row.isActive === 'number') row.isActive = next ? 1 : 0;
    else row.__uiActive = next;
  }
}
