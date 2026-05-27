import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-e-court-case-type-popup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './e-court-case-type-popup.component.html',
  styleUrl: './e-court-case-type-popup.component.css'
})
export class ECourtCaseTypePopupComponent {
  constructor(
    private dialogRef: MatDialogRef<ECourtCaseTypePopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { type_name?: string; cnr?: string }
  ) {
    this.dialogRef.disableClose = false;
    this.dialogRef.addPanelClass('e-court-case-type-dialog');
  }

  close(): void {
    this.dialogRef.close();
  }
}
