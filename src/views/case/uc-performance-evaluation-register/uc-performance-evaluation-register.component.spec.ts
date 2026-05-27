import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerformanceEvaluationRegisterComponent } from './uc-performance-evaluation-register.component';

describe('UcPerformanceEvaluationRegisterComponent', () => {
  let component: UcPerformanceEvaluationRegisterComponent;
  let fixture: ComponentFixture<UcPerformanceEvaluationRegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerformanceEvaluationRegisterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerformanceEvaluationRegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
