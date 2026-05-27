import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WitnessEntryRegisterComponent } from './witness-entry-register.component';

describe('WitnessEntryRegisterComponent', () => {
  let component: WitnessEntryRegisterComponent;
  let fixture: ComponentFixture<WitnessEntryRegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WitnessEntryRegisterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WitnessEntryRegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
