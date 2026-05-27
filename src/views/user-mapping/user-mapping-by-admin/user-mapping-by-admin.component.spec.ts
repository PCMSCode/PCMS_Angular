import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { UserMappingByAdminComponent } from './user-mapping-by-admin.component';

describe('UserMappingByAdminComponent', () => {
  let component: UserMappingByAdminComponent;
  let fixture: ComponentFixture<UserMappingByAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        MatDialogModule,
        NoopAnimationsModule,
        UserMappingByAdminComponent
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UserMappingByAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
