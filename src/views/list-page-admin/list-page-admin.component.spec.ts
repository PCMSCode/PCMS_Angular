import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { ListPageAdminComponent } from './list-page-admin.component';

describe('ListPageAdminComponent', () => {
  let component: ListPageAdminComponent;
  let fixture: ComponentFixture<ListPageAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        MatDialogModule,
        NoopAnimationsModule,
        ListPageAdminComponent
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListPageAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
