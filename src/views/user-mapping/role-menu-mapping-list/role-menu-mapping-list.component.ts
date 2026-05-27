import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Router } from '@angular/router';
import { DropdownListInterface } from '../../shared/model/shared.model';
import { ApiService } from '../../shared/services/api.service';
import { NotificationService } from '../../shared/services/notification.service';
import { UrlService } from '../../shared/services/url.service';

interface MenuApiItem {
  RowID: number;
  Id: number;
  ParentId: number;
  EnglishName: string;
  HindiName: string | null;
  LinkPage: string | null;
  Icon: string | null;
  IsDisplay: boolean;
  DisplayOrder: number;
  IsActive: boolean;
  CreatedBy: number;
  CreatedOn: string | null;
  UpdatedBy: number | null;
  UpdatedOn: string | null;
  ParentName: string | null;
}

interface MenuPermissions {
  add: boolean;
  edit: boolean;
  delete: boolean;
}

interface MenuTreeNode extends MenuApiItem {
  children: MenuTreeNode[];
  expanded: boolean;
  selected: boolean;
  indeterminate: boolean;
  level: number;
  permissions: MenuPermissions;
}

interface MenuPayloadChild {
  id: number;
  parentId: number;
  englishName: string;
  linkPage: string;
  icon: string;
  isDisplay: boolean;
  isSelected: boolean;
  isAddPermission: boolean;
  isEditPermission: boolean;
  isDeletePermission: boolean;
}

interface MenuPayloadParent {
  id: number;
  englishName: string;
  linkPage: string;
  icon: string;
  isDisplay: boolean;
  isSelected: boolean;
  isAddPermission: boolean;
  isEditPermission: boolean;
  isDeletePermission: boolean;
  subMenus: MenuPayloadChild[];
}

interface MenuMappedItem {
  id: number;
  parentId?: number;
  englishName?: string;
  linkPage?: string;
  icon?: string;
  isDisplay?: boolean;
  isSelected?: boolean;
  isAddPermission?: boolean;
  isEditPermission?: boolean;
  isDeletePermission?: boolean;
  subMenus?: MenuMappedItem[];
}

@Component({
  selector: 'app-role-menu-mapping-list',
  standalone: true,
  imports: [
    CommonModule,
    NgSelectModule,
    ReactiveFormsModule
  ],
  templateUrl: './role-menu-mapping-list.component.html',
  styleUrl: './role-menu-mapping-list.component.css'
})
export class RoleMenuMappingListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly url = inject(UrlService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  isSaving = false;
  isLoadingMenus = false;
  roleDropdown: DropdownListInterface[] = [];
  menuTree: MenuTreeNode[] = [];

  roleMenuMappingForm: FormGroup = new FormGroup({
    role: new FormControl(null, [Validators.required])
  });

  get isSubmitDisabled(): boolean {
    return this.isSaving || !this.roleMenuMappingForm.valid;
  }

  get selectedMenuCount(): number {
    return this.collectSelectedMenus(this.menuTree).length;
  }

  ngOnInit(): void {
    this.getRolesDropdown();
    this.getMenuListmappinglist();
    this.roleMenuMappingForm.controls['role'].valueChanges.subscribe((roleId) => {
      if (!roleId) {
        this.clearTreeSelections();
        return;
      }

      this.getMenuMapByRoleId(roleId);
    });
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.roleMenuMappingForm.get(controlName);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  getRolesDropdown(): void {
    this.api.get(this.url.getRoleAuthDropdown()).subscribe({
      next: (res: any) => {
        this.roleDropdown = res.data || [];
      },
      error: () => {
        this.roleDropdown = [];
      }
    });
  }

  getMenuListmappinglist(): void {
    this.isLoadingMenus = true;

    this.api.get(this.url.getMenulist()).subscribe({
      next: (res: any) => {
        this.isLoadingMenus = false;
        const menuList: MenuApiItem[] = res?.data || [];
        this.menuTree = this.buildMenuTree(menuList);

        const storedRoleId = JSON.parse(localStorage.getItem('roleId') || '{}')?.roleId;
        if (storedRoleId) {
          this.roleMenuMappingForm.patchValue({ role: String(storedRoleId) }, { emitEvent: true });
        }
      },
      error: () => {
        this.isLoadingMenus = false;
        this.menuTree = [];
        this.notify.showNotification('error', 'Unable to load menu tree');
      }
    });
  }

  getMenuMapByRoleId(roleId: number | string): void {
    if (!roleId) {
      this.clearTreeSelections();
      return;
    }
    this.api.get(this.url.GetMenuMapByRoleID(roleId)).subscribe({
      next: (res: any) => {
        this.clearTreeSelections();
        const mappedMenus: MenuMappedItem[] = res?.data || [];
        this.bindRoleMenuMapping(mappedMenus);
      },
      error: () => {
        this.clearTreeSelections();
        this.notify.showNotification('error', 'Unable to load role menu mapping');
      }
    });
  }

  private buildMenuTree(menuList: MenuApiItem[]): MenuTreeNode[] {
    const sortedMenuList = [...menuList].sort((first, second) => {
      const orderDifference = Number(first?.DisplayOrder || 0) - Number(second?.DisplayOrder || 0);
      return orderDifference !== 0 ? orderDifference : Number(first?.Id || 0) - Number(second?.Id || 0);
    });

    const menuNodeMap = new Map<number, MenuTreeNode>();

    sortedMenuList.forEach((menuItem) => {
      menuNodeMap.set(Number(menuItem.Id), {
        ...menuItem,
        Icon: String(menuItem?.Icon || '').trim(),
        children: [],
        expanded: false,
        selected: false,
        indeterminate: false,
        level: 0,
        permissions: {
          add: false,
          edit: false,
          delete: false
        }
      });
    });
    const rootNodes: MenuTreeNode[] = [];

    menuNodeMap.forEach((menuNode) => {
      const parentId = Number(menuNode.ParentId || 0);
      const parentNode = menuNodeMap.get(parentId);

      if (!parentId || !parentNode) {
        rootNodes.push(menuNode);
        return;
      }

      parentNode.children.push(menuNode);
    });

    this.assignLevels(rootNodes, 0);
    return rootNodes;
  }

  private assignLevels(nodes: MenuTreeNode[], level: number): void {
    nodes.forEach((node) => {
      node.level = level;
      this.assignLevels(node.children, level + 1);
    });
  }

  trackByMenuId(_index: number, node: MenuTreeNode): number {
    return Number(node.Id);
  }

  hasChildren(node: MenuTreeNode): boolean {
    return node.children.length > 0;
  }

  toggleExpanded(node: MenuTreeNode): void {
    if (!this.hasChildren(node)) {
      return;
    }

    node.expanded = !node.expanded;
  }

  onMenuChecked(node: MenuTreeNode, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.setSelectionRecursively(node, isChecked);
    this.refreshTreeSelectionState();
  }

  togglePermission(node: MenuTreeNode, permissionKey: keyof MenuPermissions): void {
    if (!node.selected) {
      node.selected = true;
    }

    node.permissions[permissionKey] = !node.permissions[permissionKey];
    this.refreshTreeSelectionState();
  }

  private setSelectionRecursively(node: MenuTreeNode, isSelected: boolean): void {
    node.selected = isSelected;
    node.indeterminate = false;

    if (!isSelected) {
      node.permissions = {
        add: false,
        edit: false,
        delete: false
      };
    }

    node.children.forEach((childNode) => this.setSelectionRecursively(childNode, isSelected));
  }

  private refreshTreeSelectionState(): void {
    const updateNodeState = (node: MenuTreeNode): void => {
      node.children.forEach(updateNodeState);

      if (!node.children.length) {
        node.indeterminate = false;
        return;
      }

      const allChildrenSelected = node.children.every((childNode) => childNode.selected && !childNode.indeterminate);
      const anyChildSelected = node.children.some((childNode) => childNode.selected || childNode.indeterminate);

      if (allChildrenSelected) {
        node.selected = true;
        node.indeterminate = false;
        return;
      }

      if (anyChildSelected) {
        node.selected = false;
        node.indeterminate = true;
        return;
      }

      node.indeterminate = false;
    };

    this.menuTree.forEach(updateNodeState);
  }

  private clearTreeSelections(): void {
    const resetNode = (node: MenuTreeNode): void => {
      node.selected = false;
      node.indeterminate = false;
      node.expanded = false;
      node.permissions = {
        add: false,
        edit: false,
        delete: false
      };
      node.children.forEach(resetNode);
    };

    this.menuTree.forEach(resetNode);
  }

  private bindRoleMenuMapping(mappedMenus: MenuMappedItem[]): void {
    const mappedMenuMap = new Map<number, MenuMappedItem>();

    const registerItems = (items: MenuMappedItem[]): void => {
      items.forEach((item) => {
        mappedMenuMap.set(Number(item.id || 0), item);
        if (Array.isArray(item.subMenus) && item.subMenus.length) {
          registerItems(item.subMenus);
        }
      });
    };

    registerItems(mappedMenus);

    const applyNodeState = (node: MenuTreeNode): void => {
      const matchedMenu = mappedMenuMap.get(Number(node.Id || 0));

      if (matchedMenu) {
        node.selected = !!matchedMenu.isSelected;
        node.permissions = {
          add: !!matchedMenu.isAddPermission,
          edit: !!matchedMenu.isEditPermission,
          delete: !!matchedMenu.isDeletePermission
        };
      }

      node.children.forEach(applyNodeState);

      if (node.children.some((childNode) => childNode.selected || childNode.indeterminate)) {
        node.expanded = true;
      }
    };

    this.menuTree.forEach(applyNodeState);
    this.refreshTreeSelectionState();
  }

  resetMappingForm(): void {
    this.roleMenuMappingForm.reset({
      role: null
    });
    this.menuTree = this.buildMenuTree(this.collectOriginalMenuData(this.menuTree));
  }

  private collectOriginalMenuData(nodes: MenuTreeNode[]): MenuApiItem[] {
    return nodes.flatMap((node) => {
      const currentNode: MenuApiItem = {
        RowID: node.RowID,
        Id: node.Id,
        ParentId: node.ParentId,
        EnglishName: node.EnglishName,
        HindiName: node.HindiName,
        LinkPage: node.LinkPage,
        Icon: node.Icon,
        IsDisplay: node.IsDisplay,
        DisplayOrder: node.DisplayOrder,
        IsActive: node.IsActive,
        CreatedBy: node.CreatedBy,
        CreatedOn: node.CreatedOn,
        UpdatedBy: node.UpdatedBy,
        UpdatedOn: node.UpdatedOn,
        ParentName: node.ParentName
      };

      return [currentNode, ...this.collectOriginalMenuData(node.children)];
    });
  }

  private collectSelectedMenus(nodes: MenuTreeNode[]): Array<{
    menuId: number;
    parentId: number;
    roleId: number;
    isAddPermission: boolean;
    isEditPermission: boolean;
    isDeletePermission: boolean;
  }> {
    const selectedRoleId = Number(this.roleMenuMappingForm.value.role || 0);

    return nodes.flatMap((node) => {
      const currentNode = node.selected || node.indeterminate
        ? [{
            menuId: Number(node.Id),
            parentId: Number(node.ParentId || 0),
            roleId: selectedRoleId,
            isAddPermission: node.permissions.add,
            isEditPermission: node.permissions.edit,
            isDeletePermission: node.permissions.delete
          }]
        : [];

      return [...currentNode, ...this.collectSelectedMenus(node.children)];
    });
  }

  private buildSavePayloadMenus(nodes: MenuTreeNode[]): MenuPayloadParent[];
  private buildSavePayloadMenus(nodes: MenuTreeNode[]): MenuPayloadParent[] {
    return nodes
      .filter((node) => node.selected || node.indeterminate)
      .map((node) => {
        const subMenus = this.buildSubMenuPayload(node.children);
        const hasSelectedSubMenu = subMenus.length > 0;

        return {
          id: Number(node.Id || 0),
          englishName: String(node.EnglishName || ''),
          linkPage: String(node.LinkPage || ''),
          icon: String(node.Icon || ''),
          isDisplay: !!node.IsDisplay,
          isSelected: !!(node.selected || node.indeterminate),
          isAddPermission: hasSelectedSubMenu ? true : !!node.permissions.add,
          isEditPermission: hasSelectedSubMenu ? true : !!node.permissions.edit,
          isDeletePermission: hasSelectedSubMenu ? true : !!node.permissions.delete,
          subMenus
        };
      });
  }

  private buildSubMenuPayload(nodes: MenuTreeNode[]): MenuPayloadChild[] {
    return nodes
      .filter((node) => node.selected || node.indeterminate)
      .map((node) => ({
        id: Number(node.Id || 0),
        parentId: Number(node.ParentId || 0),
        englishName: String(node.EnglishName || ''),
        linkPage: String(node.LinkPage || ''),
        icon: String(node.Icon || ''),
        isDisplay: !!node.IsDisplay,
        isSelected: !!(node.selected || node.indeterminate),
        isAddPermission: !!node.permissions.add,
        isEditPermission: !!node.permissions.edit,
        isDeletePermission: !!node.permissions.delete
      }));
  }

  onSave(): void {
    if (!this.roleMenuMappingForm.valid) {
      this.roleMenuMappingForm.markAllAsTouched();
      return;
    }

    const selectedMenus = this.collectSelectedMenus(this.menuTree);

    if (!selectedMenus.length) {
      this.notify.showNotification('error', 'Please select at least one menu');
      return;
    }

    const reqParam = {
      roleId: Number(this.roleMenuMappingForm.value.role || 0),
      data: this.buildSavePayloadMenus(this.menuTree)
    };
    
    this.isSaving = true;
    console.log('Payload for saving menu permissions:', reqParam);
    this.api.post(this.url.addEditUserMenu(), reqParam).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        if (res?.status) {
          this.notify.showNotification('success', res?.message || res?.msg );
          const currentUrl = this.router.url;
          this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
            this.router.navigateByUrl(currentUrl);
          });
        } else {
          this.notify.showNotification('error', res?.message || res?.msg );
        }
      },
      error: () => {
        this.isSaving = false;
        this.notify.showNotification('error', 'Unable to save menu permissions');
      }
    });

  }
}
