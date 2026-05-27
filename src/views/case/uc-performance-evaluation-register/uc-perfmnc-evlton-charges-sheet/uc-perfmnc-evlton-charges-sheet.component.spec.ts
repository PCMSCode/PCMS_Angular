import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerfmncEvltonChargesSheetComponent } from './uc-perfmnc-evlton-charges-sheet.component';

describe('UcPerfmncEvltonChargesSheetComponent', () => {
  let component: UcPerfmncEvltonChargesSheetComponent;
  let fixture: ComponentFixture<UcPerfmncEvltonChargesSheetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerfmncEvltonChargesSheetComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerfmncEvltonChargesSheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
