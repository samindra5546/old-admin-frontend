import { lazy } from '@loadable/component';
import { RouterProvider } from 'react-router-dom';
import { buildBrowserRouter } from './utilities/routerUtils';

// Error component
import ErrorComponent from './common/pages/Error/ErrorComponent';

//outlets
import AccountingAdminOutlet from './outlets/AccountingAdminOutlet';
import AdminPanelOutlet from './outlets/AdminPanelOutlet';
import AppOutlet from './outlets/AppOutlet';
import AssetManagementAdminOutlet from './outlets/AssetManagementAdminOutlet';
import AuthorizedOutlet from './outlets/AuthorizedOutlet';
import CmsOutlet from './outlets/CmsOutlet';
import CodAdminOutlet from './outlets/CodAdminOutlet';
import CRMOutlet from './outlets/CRMOutlet';
import FlightAdminOutlet from './outlets/FlightAdminOutlet';
import GreetingsAdminOutlet from './outlets/GreetingsAdminOutlet';
import GroupFareAdminOutlet from './outlets/GroupFareAdminOutlet';
import InsuranceAdminOutlet from './outlets/InsuranceAdminOutlet';
import SecurityAdminOutlet from './outlets/SecurityAdminOutlet';
import TourAdminOutlet from './outlets/TourAdminOutlet';
import VisaAdminOutlet from './outlets/VisaAdminOutlet';

// project routes
import AccountingRoutes from './accounting/AccountingRoutes';
import AdminPanelRoutes from './adminPanel/AdminPanelRoutes';
import AssetManagementRoutes from './assetManagement/AssetManagementRoutes';
import CodRoutes from './cashOnDelivery/CodRoutes';
import CmsRoutes from './cms/CmsRoutes';
import SetupAuthenticator from './common/pages/Auth/SetupAuthenticator';
import CRMRoutes from './crm/CRMRoutes';
import FlightRoutes from './flight/FlightRoutes';
import GreetingsRoutes from './greetings/GreetingsRoutes';
import GroupFareRoutes from './groupFare/GroupFareRoutes';
import InsuranceRoutes from './insurance/InsuranceRoutes';
import RequisitionAdminOutlet from './outlets/RequisitionAdminOutlet';
import RequisitionRoutes from './requisition/RequisitionRoutes';
import SecurityRoutes from './security/SecurityRoutes';
import TourRoutes from './tour/Routes';
import VisaRoutes from './visa/VisaRoutes';

//#region Lazy imports
const HomePage = lazy(() => import('./common/pages/Home/HomePage'));
const Login = lazy(() => import('./common/pages/Auth/Login'));
const NotFoundError = lazy(() => import('./common/pages/Error/NotFoundError'));
const ChangeDefaultPassword = lazy(
  () => import('./common/pages/Auth/ChangeDefaultPassword')
);
//#endregion

const MainApp = () => {
  const appRoutes = [
    {
      path: '/',
      element: <AppOutlet />,
      errorElement: <ErrorComponent />,
      children: [
        //auth
        {
          path: 'login',
          element: <Login />
        },

        //change default password
        {
          path: 'force-update-password',
          element: <ChangeDefaultPassword />
        },

        //set default authenticator
        {
          path: 'force-update-authenticator',
          element: <SetupAuthenticator />
        },

        // main layout
        {
          path: '',
          element: <AuthorizedOutlet />,
          children: [
            {
              path: '',
              element: <HomePage />
            },
            {
              path: '',
              element: <SecurityAdminOutlet />,
              children: SecurityRoutes
            },
            {
              path: '',
              element: <AdminPanelOutlet />,
              children: AdminPanelRoutes
            },
            {
              path: '',
              element: <CmsOutlet />,
              children: CmsRoutes
            },
            {
              path: '',
              element: <FlightAdminOutlet />,
              children: FlightRoutes
            },
            {
              path: '',
              element: <InsuranceAdminOutlet />,
              children: InsuranceRoutes
            },
            {
              path: '',
              element: <GroupFareAdminOutlet />,
              children: GroupFareRoutes
            },
            {
              path: '',
              element: <AccountingAdminOutlet />,
              children: AccountingRoutes
            },
            {
              path: '',
              element: <AssetManagementAdminOutlet />,
              children: AssetManagementRoutes
            },
            {
              path: '',
              element: <RequisitionAdminOutlet />,
              children: RequisitionRoutes
            },
            {
              path: '',
              element: <TourAdminOutlet />,
              children: TourRoutes
            },
            {
              path: '',
              element: <VisaAdminOutlet />,
              children: VisaRoutes
            },
            {
              element: <CRMOutlet />,
              children: CRMRoutes
            },
            {
              path: '',
              element: <GreetingsAdminOutlet />,
              children: GreetingsRoutes
            },
            {
              path: '',
              element: <CodAdminOutlet />,
              children: CodRoutes
            },
            // inner 404 page
            {
              path: '*',
              element: <NotFoundError />
            }
          ]
        },
        // outer 404 page
        {
          path: '*',
          element: <NotFoundError />
        }
      ]
    }
  ];

  const router = buildBrowserRouter(appRoutes);
  return <RouterProvider router={router} />;
};

export default MainApp;
