import { lazy } from '@loadable/component';
import { Fragment, Suspense } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import UserInfo from './UserInfo';

const TwoFactorAuthentication = lazy(() => import('./TwoFactorAuthentication'));
const ChangePassword = lazy(() => import('./ChangePassword'));
const UserNotification = lazy(() => import('./UserNotification'));

const tabConfig = [
  {
    key: '',
    title: 'User Info',
    component: UserInfo
  },
  {
    key: '2fa',
    title: 'Authenticator',
    component: TwoFactorAuthentication
  },
  {
    key: 'password',
    title: 'Change Password',
    component: ChangePassword
  },
  {
    key: 'notifications',
    title: 'Notifications',
    component: UserNotification
  }
];

const UserProfile = () => {
  const [queryParams, setQueryParams] = useSearchParams();
  const tab = queryParams.get('t') || '';

  const setTab = (key) => {
    setQueryParams((params) => {
      if (!key) {
        params.delete('t');
        return params;
      }
      params.set('t', key);
      return params;
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="User Profile" motherMenu="Profile" />
      <Tabs
        activeKey={tab}
        onSelect={setTab}
        id="user-profile-tabs"
        className="custom-tab-user-profile mx-2"
        mountOnEnter
        unmountOnExit>
        {tabConfig.map(({ key, title, component: Component }) => (
          <Tab
            key={key}
            eventKey={key}
            title={<h5 className="mb-0">{title}</h5>}>
            <Suspense fallback={<SuspenseFallback />}>
              {tab === key && <Component />}
            </Suspense>
          </Tab>
        ))}
      </Tabs>
    </Fragment>
  );
};

const SuspenseFallback = () => (
  <div className="card">
    <div className="card-body">
      <CustomLoading fullscreen={false} />
    </div>
  </div>
);

export default UserProfile;
