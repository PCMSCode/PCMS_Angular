import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerfmncEvltonFileComponent } from './uc-perfmnc-evlton-file.component';

describe('UcPerfmncEvltonFileComponent', () => {
  let component: UcPerfmncEvltonFileComponent;
  let fixture: ComponentFixture<UcPerfmncEvltonFileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerfmncEvltonFileComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerfmncEvltonFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
