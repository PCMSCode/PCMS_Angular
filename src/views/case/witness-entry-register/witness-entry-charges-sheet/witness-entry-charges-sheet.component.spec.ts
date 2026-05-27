import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WitnessEntryChargesSheetComponent } from './witness-entry-charges-sheet.component';

describe('WitnessEntryChargesSheetComponent', () => {
  let component: WitnessEntryChargesSheetComponent;
  let fixture: ComponentFixture<WitnessEntryChargesSheetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WitnessEntryChargesSheetComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WitnessEntryChargesSheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
