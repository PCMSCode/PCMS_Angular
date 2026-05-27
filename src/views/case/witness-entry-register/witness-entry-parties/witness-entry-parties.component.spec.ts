import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WitnessEntryPartiesComponent } from './witness-entry-parties.component';

describe('WitnessEntryPartiesComponent', () => {
  let component: WitnessEntryPartiesComponent;
  let fixture: ComponentFixture<WitnessEntryPartiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WitnessEntryPartiesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WitnessEntryPartiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
