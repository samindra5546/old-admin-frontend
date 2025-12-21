import { Helmet } from 'react-helmet-async';
import { IoMdArrowRoundBack } from 'react-icons/io';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMenuContext } from '../../context/MenuProvider';
import { useUserContext } from '../../context/UserProvider';

export const Breadcrumb = ({ isBack }) => {
  const { menuData } = useMenuContext() ?? {};
  const location = useLocation();
  const navigate = useNavigate();
  const companyName = useUserContext()?.userData?.companyName ?? 'FirstTrip';

  const findMenuByPathName = () => {
    const currentPath = location.pathname.startsWith('/')
      ? location.pathname.substring(1)
      : location.pathname;
    let parentMenu = null;
    let submenuName = null;

    for (const menu of menuData) {
      for (const subMenu of menu.children) {
        if (subMenu.action === currentPath) {
          parentMenu = menu.name;
          submenuName = subMenu.name;
          break;
        }
      }
      if (parentMenu) break;
    }

    return { parentMenu, submenuName };
  };

  const { parentMenu, submenuName } = findMenuByPathName();

  return (
    <>
      <Helmet>
        <title>{`${submenuName ? submenuName + ' - ' : ''}${
          parentMenu ? parentMenu + ' - ' : ''
        }${companyName} - Admin`}</title>
      </Helmet>
      <div className="row page-titles mx-0">
        <div className="d-flex justify-content-between align-items-center">
          <ol className="breadcrumb">
            <li style={{ fontSize: '12px' }} className="breadcrumb-item active">
              <Link to="/">
                <i className="material-icons" style={{ fontSize: '16px' }}>
                  grid_view
                </i>
              </Link>
            </li>
            <li style={{ fontSize: '12px' }} className="breadcrumb-item active">
              {parentMenu}
            </li>
            <li style={{ fontSize: '12px' }} className="breadcrumb-item active">
              {submenuName}
            </li>
            {/* <li style={{ fontSize: '12px' }} className="breadcrumb-item">
              {activeMenu}
            </li>
            {subMenus?.length &&
              subMenus?.map((menu, i) => (
                <li key={i} className="breadcrumb-item">
                  {menu}
                </li>
              ))} */}
          </ol>
          <div>
            {isBack && (
              <IoMdArrowRoundBack
                className="text-primary cursor-pointer"
                style={{ fontSize: '26px', cursor: 'pointer' }}
                onClick={() => navigate(-1)}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};
