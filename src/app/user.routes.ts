import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

export const routes: Routes = [

    {
        path : 'permission-mapping-list',
        loadComponent : () => import('../views/list-page-admin/list-page-admin.component').then(m => m.ListPageAdminComponent),
        canActivate : []
    },
    {
        path : 'new-user-mapping',
        loadComponent : () => import('../views/user-mapping/user-mapping-by-admin/user-mapping-by-admin.component').then(m => m.UserMappingByAdminComponent),
        canActivate : []
    },
    {
        path : 'new-user-mapping-admin',
        loadComponent : () => import('../views/user-mapping/user-mapping-by-admin/new-user-mapping-admin/new-user-mapping-admin.component').then(m => m.NewUserMappingAdminComponent),
        canActivate : []
    },
    {
        path : 'menu-mapping-list',
        loadComponent : () => import('../views/user-mapping/role-menu-mapping-list/role-menu-mapping-list.component').then(m => m.RoleMenuMappingListComponent),
        canActivate : []
    }

]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }