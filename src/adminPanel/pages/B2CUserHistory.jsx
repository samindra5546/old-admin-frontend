import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import UserHistoryServiceDetails from '../../shared/components/UserHistoryServiceDetails';
import B2CUserHistoryHeader from '../components/AdminPanel/B2CUser/History/B2CUserHistoryHeader';
import B2CUserInformation from '../components/AdminPanel/B2CUser/History/B2CUserInformation';
import adminPanelAPI from '../helpers/adminPanelAPI';

export default function B2CUserHistory() {
  //#region defination
  const navigate = useNavigate();
  const { id: userId } = useParams();

  //#endregion

  //#region query
  const {
    data: { data: { data: b2cUserDetails = {} } = {} } = {},
    isFetching: userDetailsLoading
  } = useQuery({
    queryKey: ['b2cUserDetailsData'],
    queryFn: () =>
      adminPanelAPI(`/api/B2CUser/GetB2CUserInformationById?UserId=${userId}`),
    enabled: !!userId,
    onError: (error) => handleOnErrorValidationMessage(error)
  });
  //#endregion

  const isBackCallback = () => {
    navigate('/b2c-user-list');
  };

  //#region presentation
  return (
    <div>
      <PageTitle
        activeMenu="B2C User List"
        motherMenu="User Management"
        isBackCallback={isBackCallback}
      />

      {/* user info card */}
      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">B2C User History</h4>
          </div>
        </div>

        <div className="card-body table-container">
          <div className="row">
            {userDetailsLoading ? (
              <CustomLoading fullscreen={false} />
            ) : (
              <>
                <div className="col-xl-12">
                  <B2CUserHistoryHeader data={b2cUserDetails} />
                </div>
                <div className="col-xl-12 mt-5">
                  <B2CUserInformation data={b2cUserDetails} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* service details card */}
      <UserHistoryServiceDetails />
    </div>
  );
  //#endregion
}
