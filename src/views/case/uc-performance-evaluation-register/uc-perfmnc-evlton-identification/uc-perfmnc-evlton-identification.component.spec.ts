import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerfmncEvltonIdentificationComponent } from './uc-perfmnc-evlton-identification.component';

describe('UcPerfmncEvltonIdentificationComponent', () => {
  let component: UcPerfmncEvltonIdentificationComponent;
  let fixture: ComponentFixture<UcPerfmncEvltonIdentificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerfmncEvltonIdentificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerfmncEvltonIdentificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
