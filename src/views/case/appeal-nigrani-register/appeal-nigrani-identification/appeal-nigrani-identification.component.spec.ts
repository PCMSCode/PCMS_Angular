import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppealNigraniIdentificationComponent } from './appeal-nigrani-identification.component';

describe('AppealNigraniIdentificationComponent', () => {
  let component: AppealNigraniIdentificationComponent;
  let fixture: ComponentFixture<AppealNigraniIdentificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppealNigraniIdentificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AppealNigraniIdentificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
