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
const UserProfile = lazy(() => import('./pages/UserProfile/UserProfile'));
const APIConsumer = lazy(() => import('./pages/APIConsumer'));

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
    path: 'user-profile',
    element: <UserProfile />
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
  },
  {
    path: 'api-consumer',
    element: <APIConsumer />
  }
];

export default SecurityRoutes;
