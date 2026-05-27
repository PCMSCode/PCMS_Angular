import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WitnessEntryIdentificationComponent } from './witness-entry-identification.component';

describe('WitnessEntryIdentificationComponent', () => {
  let component: WitnessEntryIdentificationComponent;
  let fixture: ComponentFixture<WitnessEntryIdentificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WitnessEntryIdentificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WitnessEntryIdentificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
