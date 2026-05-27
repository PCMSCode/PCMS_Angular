import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UcPerfmncPartiesComponent } from './uc-perfmnc-parties.component';

describe('UcPerfmncPartiesComponent', () => {
  let component: UcPerfmncPartiesComponent;
  let fixture: ComponentFixture<UcPerfmncPartiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UcPerfmncPartiesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UcPerfmncPartiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
