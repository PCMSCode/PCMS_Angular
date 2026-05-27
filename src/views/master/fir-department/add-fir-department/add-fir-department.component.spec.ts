import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddFirDepartmentComponent } from './add-fir-department.component';

describe('AddFirDepartmentComponent', () => {
  let component: AddFirDepartmentComponent;
  let fixture: ComponentFixture<AddFirDepartmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddFirDepartmentComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(AddFirDepartmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

