import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerfmncEvltonReviewSubmitComponent } from './uc-perfmnc-evlton-review-submit.component';

describe('UcPerfmncEvltonReviewSubmitComponent', () => {
  let component: UcPerfmncEvltonReviewSubmitComponent;
  let fixture: ComponentFixture<UcPerfmncEvltonReviewSubmitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerfmncEvltonReviewSubmitComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerfmncEvltonReviewSubmitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
