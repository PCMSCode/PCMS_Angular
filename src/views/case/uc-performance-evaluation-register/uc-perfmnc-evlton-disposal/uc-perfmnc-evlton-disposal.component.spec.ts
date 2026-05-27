import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerfmncEvltonDisposalComponent } from './uc-perfmnc-evlton-disposal.component';

describe('UcPerfmncEvltonDisposalComponent', () => {
  let component: UcPerfmncEvltonDisposalComponent;
  let fixture: ComponentFixture<UcPerfmncEvltonDisposalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerfmncEvltonDisposalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerfmncEvltonDisposalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
