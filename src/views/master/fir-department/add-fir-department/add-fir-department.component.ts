import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { ApiService } from '../../../shared/services/api.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { UrlService } from '../../../shared/services/url.service';
import { WordsRestrictService } from '../../../shared/services/words-restrict.service';
import constants from '../../../shared/utils/constants';
import { safeTextValidator } from '../../../shared/utils/form-validators';

@Component({
  selector: 'app-add-fir-department',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './add-fir-department.component.html',
  styleUrl: './add-fir-department.component.css'
})
export class AddFirDepartmentComponent {
  editFirDept: any;

  addFirDeptForm: FormGroup = new FormGroup({
    firDeptNameEng: new FormControl(null, [
      Validators.required,
      Validators.pattern('^[A-Za-z ]+$'),
      safeTextValidator()
    ]),
    firDeptNameHindi: new FormControl(null, [safeTextValidator()]),
    shortName: new FormControl(null, [
      Validators.required,
      Validators.pattern('^[A-Za-z ]+$'),
      safeTextValidator()
    ])
  });

  constructor(
    public restrictChar: WordsRestrictService,
    private notify: NotificationService,
    private api: ApiService,
    private url: UrlService,
    private _router: Router
  ) {}

  ngOnInit(): void {
    this.editFirDept = history.state?.addEditFirDept;

    if (this.editFirDept) {
      this.addFirDeptForm.patchValue({
        firDeptNameEng: this.editFirDept.FIRDeptNameEng ?? '',
        firDeptNameHindi: this.editFirDept.FIRDeptNameHindi ?? '',
        shortName: this.editFirDept.FIRDeptShortName ?? ''
      });
    }
  }

  onSave() {
    if (!this.addFirDeptForm.valid) {
      this.addFirDeptForm.markAllAsTouched();
      return;
    }

    const reqParam = {
      data: {
        FIRDeptID: this.editFirDept?.FIRDeptID || 0,
        FIRDeptNameEng: this.addFirDeptForm.value.firDeptNameEng,
        FIRDeptNameHindi: this.addFirDeptForm.value.firDeptNameHindi || '',
        FIRDeptShortName: this.addFirDeptForm.value.shortName,
        IsActive: true,
        IsDeleted: false,
        createdBy: 0,
        createdOn: new Date().toISOString(),
        updatedBy: 0,
        updatedOn: new Date().toISOString(),
        deleteBy: 0,
        deleteOn: new Date().toISOString(),
        rowID: 0
      }
    };

    this.api.post(this.url.addEditFirDepartment(), reqParam).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.notify.showNotification('success', res.msg || res.message);
          window.scrollTo(0, 0);
          this._router.navigateByUrl('master/fir-department');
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

  onCancel() {
    this._router.navigateByUrl('master/fir-department');
  }

  onPasteOnlyLetters(event: ClipboardEvent, controlName: string): void {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text') || '';
    const lettersOnly = pastedText.replace(/[^a-zA-Z]/g, '');
    this.addFirDeptForm.patchValue({ [controlName]: lettersOnly.trim() });
  }
}
