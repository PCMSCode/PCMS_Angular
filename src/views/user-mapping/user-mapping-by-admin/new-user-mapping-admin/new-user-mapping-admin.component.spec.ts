import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { NewUserMappingAdminComponent } from './new-user-mapping-admin.component';

describe('NewUserMappingAdminComponent', () => {
  let component: NewUserMappingAdminComponent;
  let fixture: ComponentFixture<NewUserMappingAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule, NewUserMappingAdminComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NewUserMappingAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
