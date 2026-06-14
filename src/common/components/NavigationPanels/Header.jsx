import React, { useEffect, useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';
import { useMenuContext } from '../../../context/MenuProvider';
import ReactSelectInput from '../CustomInputComponents/ReactSelectInput';
import NotificationToggle from './NotificationToggle';
import ProfileMenu from './ProfileMenu';
// import TextInputController from '../FormComponents/TextInputController';
// import { useForm } from 'react-hook-form';
// import PermissionWrapper from '../AuthorizationComponents/PermissionWrapper';
// import { FlightComponentCode } from '../../../constants/PermissionComponentCode';

const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [headerFix, setHeaderFix] = useState(false);
  // const { control, handleSubmit, setValue } = useForm();

  const {
    // states
    moduleData,
    moduleLoading,
    submoduleData,
    submoduleLoading,
    selectedModuleId,
    selectedSubmoduleId,

    // methods
    setSelectedModuleId,
    setSelectedSubmoduleId
  } = useMenuContext() ?? {};

  useEffect(() => {
    const handleScroll = () => {
      setHeaderFix(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleModuleChange = (id) => {
    navigate('/');
    setSelectedModuleId(id);
  };

  const handleSubmoduleChange = (id) => {
    navigate('/');
    setSelectedSubmoduleId(id);
  };

  // const onSubmit = (data) => {
  //   const searchValue = data?.globalSearchPNR?.trim();
  //   if (searchValue) {
  //     setValue('globalSearchPNR', '');
  //     navigate(`/global-search?query=${encodeURIComponent(searchValue)}`);
  //   }
  // };

  return (
    <div
      className={`header ${headerFix || pathname === '/' ? 'is-fixed' : ''}`}>
      <div className="header-content">
        <nav className="navbar navbar-expand">
          <div className="collapse navbar-collapse justify-content-between">
            <div className="header-left">
              <div className="dashboard_bar text-capitalize">Banani</div>
            </div>

            {/* global-search-input */}
            {/* <PermissionWrapper componentCode={FlightComponentCode?.View}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div style={{ minWidth: '250px', maxWidth: '260px' }}>
                  <TextInputController
                    min={100}
                    placeholder="Search by PNR or Booking ID"
                    control={control}
                    name="globalSearchPNR"
                  />
                </div>
              </form>
            </PermissionWrapper> */}

            <div className="navbar-nav header-right">
              <div className="nav-item d-flex align-items-center gap-3">
                {/* module selector */}
                <ReactSelectInput
                  className="menu-control"
                  options={moduleData}
                  isLoading={moduleLoading}
                  onChange={handleModuleChange}
                  value={
                    !isNaN(selectedModuleId) ? Number(selectedModuleId) : null
                  }
                />

                {/* service selector */}
                <ReactSelectInput
                  className="menu-control"
                  options={submoduleData}
                  isLoading={submoduleLoading}
                  onChange={handleSubmoduleChange}
                  value={
                    !isNaN(selectedSubmoduleId)
                      ? Number(selectedSubmoduleId)
                      : null
                  }
                />

                {/* action buttons */}
                <NotificationToggle />

                {/* user profile */}
                <ProfileMenu />
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Header;
