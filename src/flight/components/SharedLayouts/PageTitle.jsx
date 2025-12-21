import { Helmet } from 'react-helmet-async';
import { IoMdArrowRoundBack } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';

const PageTitle = ({
  motherMenu,
  activeMenu,
  subMenus = [],
  isBack,
  isBackCallback = null
}) => {
  const navigate = useNavigate();
  let headerTitle = `${activeMenu} - ${motherMenu}`;
  const companyName = useUserContext()?.userData?.companyName ?? 'FirstTrip';

  if (subMenus?.length) {
    subMenus?.toReversed()?.forEach((menu) => {
      headerTitle = `${menu} - ${headerTitle}`;
    });
  }

  const handleNavigateBack = () => {
    if (isBackCallback) {
      isBackCallback();
    } else {
      navigate(-1);
    }
  };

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
            <li className="breadcrumb-item active">
              {motherMenu}
              {/* <Link to={`/${path[path.length - 1]}`}>{motherMenu}</Link> */}
            </li>
            <li className="breadcrumb-item  ">
              {/* <Link to={`/${path[path.length - 1]}`}>{activeMenu}</Link> */}
              {activeMenu}
            </li>
            {!!subMenus?.length &&
              subMenus?.map((menu, i) => (
                <li key={i + 1} className="breadcrumb-item">
                  {menu}
                </li>
              ))}
          </ol>
          <div>
            {(!!isBack || !!isBackCallback) && (
              <IoMdArrowRoundBack
                className="text-primary cursor-pointer"
                style={{ fontSize: '26px', cursor: 'pointer' }}
                onClick={handleNavigateBack}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PageTitle;
