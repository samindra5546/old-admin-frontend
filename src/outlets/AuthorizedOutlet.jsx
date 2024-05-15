import React, { Suspense, useContext } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import NavigationPanels from '../common/components/NavigationPanels';
import Footer from '../common/components/NavigationPanels/Footer';
import UnauthorizedError from '../common/pages/Error/UnauthorizedError';
import { ThemeContext } from '../context/ThemeContext';
import { useUserContext } from '../context/UserProvider';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const AuthorizedOutlet = () => {
  const { menuToggle } = useContext(ThemeContext);
  const { userFound, isPasswordUpdatedByUser, isActionValidForUser } =
    useUserContext();
  const { pathname } = useLocation();
  const isPathAuthorizedForUser = isActionValidForUser(pathname);

  if (userFound && !isPasswordUpdatedByUser) {
    return <Navigate to={'/change-default-password'} replace={true} />;
  }

  if (!userFound) {
    return <Navigate to={'/login'} state={{ authSuccessRedirect: pathname }} />;
  }

  return (
    <div id="main-wrapper" className={` ${menuToggle ? 'menu-toggle' : ''} `}>
      <Helmet>
        <title>FirstTrip - Admin</title>
      </Helmet>
      {/* <SignalRProvider> */}
      <NavigationPanels />
      <div className="content-body">
        <div className="container-fluid">
          <div key={pathname} className="outlet-container">
            <Suspense fallback={<CustomLoading />}>
              {isPathAuthorizedForUser ? <Outlet /> : <UnauthorizedError />}
            </Suspense>
          </div>
          <Footer />
        </div>
      </div>
      {/* </SignalRProvider> */}
    </div>
  );
};

export default AuthorizedOutlet;
