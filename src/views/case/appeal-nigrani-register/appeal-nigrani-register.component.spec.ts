import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppealNigraniRegisterComponent } from './appeal-nigrani-register.component';

describe('AppealNigraniRegisterComponent', () => {
  let component: AppealNigraniRegisterComponent;
  let fixture: ComponentFixture<AppealNigraniRegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppealNigraniRegisterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AppealNigraniRegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
