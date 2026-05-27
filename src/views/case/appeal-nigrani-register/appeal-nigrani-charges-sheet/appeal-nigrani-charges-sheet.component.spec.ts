import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppealNigraniChargesSheetComponent } from './appeal-nigrani-charges-sheet.component';

describe('AppealNigraniChargesSheetComponent', () => {
  let component: AppealNigraniChargesSheetComponent;
  let fixture: ComponentFixture<AppealNigraniChargesSheetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppealNigraniChargesSheetComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AppealNigraniChargesSheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
