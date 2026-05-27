import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WitnessEntryStepperComponent } from './witness-entry-stepper.component';

describe('WitnessEntryStepperComponent', () => {
  let component: WitnessEntryStepperComponent;
  let fixture: ComponentFixture<WitnessEntryStepperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WitnessEntryStepperComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WitnessEntryStepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
