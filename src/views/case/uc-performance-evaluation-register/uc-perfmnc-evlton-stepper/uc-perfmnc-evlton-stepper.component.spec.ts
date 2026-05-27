import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerfmncEvltonStepperComponent } from './uc-perfmnc-evlton-stepper.component';

describe('UcPerfmncEvltonStepperComponent', () => {
  let component: UcPerfmncEvltonStepperComponent;
  let fixture: ComponentFixture<UcPerfmncEvltonStepperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerfmncEvltonStepperComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerfmncEvltonStepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
