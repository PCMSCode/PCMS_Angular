import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FirDepartmentComponent } from './fir-department.component';

describe('FirDepartmentComponent', () => {
  let component: FirDepartmentComponent;
  let fixture: ComponentFixture<FirDepartmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FirDepartmentComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FirDepartmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

