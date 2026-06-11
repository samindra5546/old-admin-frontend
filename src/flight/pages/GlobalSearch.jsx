import { Fragment } from 'react';
import PageTitle from '../components/SharedLayouts/PageTitle';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import GlobalSearchTable from '../components/Flight/GlobalSearchTable';

const GlobalSearch = () => {
  const params = useSearchParams();
  const pnrOrBookingId = params?.[0]?.get('query') || '';
  const {
    data: { data: bookingInformation } = {},
    isLoading: bookingInformationLoading
  } = useQuery(
    [
      `/api/AllTicket/GetTicketInfoForGlobalSearch?SearchText=${pnrOrBookingId}`,
      pnrOrBookingId
    ],
    {
      enabled: !!pnrOrBookingId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        console.log('Search Result:', data);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  return (
    <Fragment>
      <PageTitle activeMenu="Global Search" motherMenu="Dashboard" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap">
                <h4 className="card-title">Global Search</h4>
              </div>
              <div className="card-body">
                <GlobalSearchTable
                  bookingInformation={bookingInformation}
                  bookingInformationLoading={bookingInformationLoading}
                />
              </div>
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default GlobalSearch;
