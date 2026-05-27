import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoleMenuMappingListComponent } from './role-menu-mapping-list.component';

describe('RoleMenuMappingListComponent', () => {
  let component: RoleMenuMappingListComponent;
  let fixture: ComponentFixture<RoleMenuMappingListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoleMenuMappingListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RoleMenuMappingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
