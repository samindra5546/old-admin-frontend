import { Suspense, useContext } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import NavigationPanels from '../common/components/NavigationPanels';
import Footer from '../common/components/NavigationPanels/Footer';
import UnauthorizedError from '../common/pages/Error/UnauthorizedError';
import ConfigurationProvider from '../context/ConfigurationProvider';
import { ThemeContext } from '../context/ThemeContext';
import { useUserContext } from '../context/UserProvider';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const AuthorizedOutlet = () => {
  const { menuToggle } = useContext(ThemeContext);
  const {
    userFound,
    requireUserPasswordUpdate,
    requireAuthenticatorSetup,
    isActionValidForUser
  } = useUserContext();
  const { pathname } = useLocation();
  const companyName = useUserContext()?.userData?.companyName ?? 'FirstTrip';

  if (!userFound) {
    return <Navigate to={'/login'} state={{ authSuccessRedirect: pathname }} />;
  }

  if (userFound && requireUserPasswordUpdate) {
    return <Navigate to={'/force-update-password'} replace={true} />;
  }

  if (userFound && requireAuthenticatorSetup) {
    return <Navigate to={'/force-update-authenticator'} replace={true} />;
  }

  const isPathAuthorizedForUser = isActionValidForUser(pathname);

  return (
    <div id="main-wrapper" className={` ${menuToggle ? 'menu-toggle' : ''} `}>
      <Helmet>
        <title>{companyName} - Admin</title>
      </Helmet>
      <NavigationPanels />
      <div className="content-body">
        <div className="container-fluid">
          <div key={pathname} className="outlet-container">
            <ConfigurationProvider>
              <Suspense fallback={<CustomLoading />}>
                {isPathAuthorizedForUser ? <Outlet /> : <UnauthorizedError />}
              </Suspense>
            </ConfigurationProvider>
          </div>
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default AuthorizedOutlet;
