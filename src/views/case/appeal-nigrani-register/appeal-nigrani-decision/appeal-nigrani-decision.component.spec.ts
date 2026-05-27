import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppealNigraniDecisionComponent } from './appeal-nigrani-decision.component';

describe('AppealNigraniDecisionComponent', () => {
  let component: AppealNigraniDecisionComponent;
  let fixture: ComponentFixture<AppealNigraniDecisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppealNigraniDecisionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AppealNigraniDecisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
