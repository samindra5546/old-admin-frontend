import { Helmet } from 'react-helmet-async';
// import { IoMdArrowRoundBack } from 'react-icons/io';
import { Link, useLocation } from 'react-router-dom';
import { useUserContext } from '../../context/UserProvider';
import { BREADCRUMB_TEXT } from '../utils/BreadcrumbJson';

const PageTitle = ({
  motherMenu,
  activeMenu,
  subMenus = [],
  isBack,
  path = null
}) => {
  const location = useLocation();
  let headerTitle = `${activeMenu} - ${motherMenu}`;
  const companyName = useUserContext()?.userData?.companyName ?? 'FirstTrip';

  const currentPath = location?.pathname;

  if (subMenus?.length) {
    subMenus?.reverse()?.forEach((menu) => {
      headerTitle = `${menu} - ${headerTitle}`;
    });
  }

  const findBreadcrumb = (breadcrumbs, dataPath) => {
    for (const category in breadcrumbs) {
      for (const key in breadcrumbs[category]) {
        if (breadcrumbs[category][key].path === dataPath) {
          return breadcrumbs[category][key];
        }
      }
    }
    return null;
  };

  const matchedBreadcrumb = findBreadcrumb(BREADCRUMB_TEXT, currentPath);

  const nameParts = matchedBreadcrumb?.name?.split(' / ') || [];
  const firstPart = nameParts[0] || '';
  const secondPart = nameParts[1] || '';
  const thirdPart = nameParts[2] || '';

  return (
    <>
      <Helmet>
        <title>
          {headerTitle} - {companyName} - Admin
        </title>
      </Helmet>

      <div className="row page-titles mx-0">
        <div className="d-flex justify-content-between align-items-center">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">{firstPart}</li>
            <li
              className={`breadcrumb-item ${matchedBreadcrumb?.listPath ? 'active text-underline-hover' : ''}`}>
              {matchedBreadcrumb?.listPath ? (
                <Link to={`/${matchedBreadcrumb?.listPath}`}>{secondPart}</Link>
              ) : (
                <li className="breadcrumb-item text-nowrap">{secondPart}</li>
              )}
            </li>
            {thirdPart && <li className="breadcrumb-item">{thirdPart}</li>}
          </ol>
        </div>
      </div>
    </>
  );
};

export default PageTitle;
