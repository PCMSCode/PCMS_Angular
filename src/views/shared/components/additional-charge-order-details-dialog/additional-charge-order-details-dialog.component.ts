import { CommonModule } from '@angular/common';
import { Component, ElementRef, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

type DialogData = { row: any };

@Component({
  selector: 'app-additional-charge-order-details-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './additional-charge-order-details-dialog.component.html',
  styleUrl: './additional-charge-order-details-dialog.component.css'
})
export class AdditionalChargeOrderDetailsDialogComponent implements OnInit {
  row: any;
  detailsList: Array<{ label: string; value: any }> = [];

  constructor(
    private dialogRef: MatDialogRef<AdditionalChargeOrderDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private el: ElementRef
  ) {
    this.row = data?.row || {};
    this.dialogRef.disableClose = false;
    this.dialogRef.addPanelClass('additional-charge-order-details-dialog-panel');

    this.detailsList = [
      { label: 'Approved By', value: this.row?.ApprovedBySSOID ?? this.row?.approvedBySSOID ?? '-' },
      { label: 'Approved Date', value: this.row?.ApprovedByDate ?? this.row?.approvedByDate ?? '-' },
      { label: 'OrderNo', value: this.row?.AdditionalChargeOrderNo ?? this.row?.additionalChargeOrderNo ?? '-' },
      { label: 'Order From Date', value: this.row?.AdditionalChargeOrderFromDate ?? this.row?.additionalChargeOrderFromDate ?? '-' },
      { label: 'Order To Date', value: this.row?.AdditionalChargeOrderToDate ?? this.row?.additionalChargeOrderToDate ?? '-' },
      { label: 'RemainingDays', value: this.row?.RemainingDays ?? this.row?.remainingDays ?? '-' },
    ];
  }

  ngOnInit(): void {
    // Match Confirmation popup behavior: remove inline max-height/overflow
    try {
      const pane = this.el.nativeElement.closest('.cdk-overlay-pane') as HTMLElement;
      if (pane) {
        pane.style.maxHeight = 'none';
        pane.style.overflow = 'visible';
        pane.style.width = 'auto';
        pane.style.maxWidth = '96vw';
      }

      const container = this.el.nativeElement.closest(
        '.mat-mdc-dialog-container, .mat-dialog-container'
      ) as HTMLElement;
      if (container) {
        container.style.maxHeight = 'none';
        container.style.overflow = 'visible';
        container.style.background = 'transparent';
        container.style.boxShadow = 'none';
        container.style.padding = '0';
      }

      const surface = this.el.nativeElement.closest('.mdc-dialog__surface') as HTMLElement;
      if (surface) {
        surface.style.maxHeight = 'none';
        surface.style.overflow = 'visible';
        surface.style.background = 'transparent';
        surface.style.boxShadow = 'none';
        surface.style.padding = '0';
        surface.style.width = 'auto';
      }
    } catch (_) {}
  }

  close(): void {
    this.dialogRef.close();
  }
}
