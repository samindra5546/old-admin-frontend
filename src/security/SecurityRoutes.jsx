import { lazy } from '@loadable/component';

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports
const Menus = lazy(() => import('./pages/Menu/Menus'));
const MenuActionPage = lazy(() => import('./pages/MenuAction/MenuActionPage'));
const MenuActionPermissionPage = lazy(
  () => import('./pages/MenuActionPermission/MenuActionPermissionPage')
);
const RoleWiseMenu = lazy(() => import('./pages/RoleWiseMenu/RoleWiseMenu'));
const Roles = lazy(() => import('./pages/Role/Roles'));
const Users = lazy(() => import('./pages/Users/Users'));
const Modules = lazy(() => import('./pages/Module/Modules'));
const Submodule = lazy(() => import('./pages/Submodule/Submodule'));
const ChangePassword = lazy(() => import('./pages/Password/ChangePassword'));

//#endregion

const SecurityRoutes = [
  {
    path: 'roles',
    element: <Roles />
  },
  {
    path: 'module',
    element: <Modules />
  },
  {
    path: 'submodule',
    element: <Submodule />
  },
  {
    path: 'users',
    element: <Users />
  },
  {
    path: 'change-password',
    element: <ChangePassword />
  },
  {
    path: 'role-wise-menu',
    element: <RoleWiseMenu />
  },
  {
    path: 'menu',
    element: <Menus />
  },
  {
    path: 'menu-action',
    element: <MenuActionPage />
  },
  {
    path: 'menu-action-permission',
    element: <MenuActionPermissionPage />
  }
];

export default SecurityRoutes;
