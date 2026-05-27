import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppealNigraniStepperComponent } from './appeal-nigrani-stepper.component';

describe('AppealNigraniStepperComponent', () => {
  let component: AppealNigraniStepperComponent;
  let fixture: ComponentFixture<AppealNigraniStepperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppealNigraniStepperComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AppealNigraniStepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
