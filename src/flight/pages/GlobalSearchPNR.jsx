import { Fragment, useState } from 'react';
import PageTitle from '../components/SharedLayouts/PageTitle';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useQuery } from '@tanstack/react-query';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import GlobalSearchPNRTable from '../components/Flight/GlobalSearchPNRTable';
import { useForm } from 'react-hook-form';
import TextInputController from '../../common/components/FormComponents/TextInputController';

const GlobalSearchPNR = () => {
  const [pnrOrBookingId, setPnrOrBookingId] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const { control, handleSubmit } = useForm();

  const {
    data: { data: bookingInformation } = {},
    isLoading: bookingInformationLoading,
  } = useQuery(
    [
      `/api/AllTicket/GetTicketInfoForGlobalSearch?SearchText=${pnrOrBookingId}`,
      'global-search-pnr',
    ],
    {
      enabled: !!pnrOrBookingId,
      cacheTime: 0,
      onSuccess: (data) => {
        if (!data?.data) {
          setHasSearched(false);
        }
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const tableDataLoading = bookingInformationLoading && hasSearched;

  const onSubmit = (data) => {
    const searchValue = data?.globalSearchPNR?.trim();
    if (searchValue) {
      setPnrOrBookingId(searchValue);
      setHasSearched(true);
    } else {
      setPnrOrBookingId(null);
    }
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Global Search PNR" motherMenu="Dashboard" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap">
                <h4 className="card-title">Global Search PNR</h4>

                {/* global-search-input */}
                <PermissionWrapper componentCode={FlightComponentCode?.View}>
                  <form
                    className="d-flex gap-3 flex-wrap"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div style={{ minWidth: '250px', maxWidth: '260px' }}>
                      <TextInputController
                        min={100}
                        placeholder="Search by PNR or Booking ID"
                        control={control}
                        name="globalSearchPNR"
                      />
                    </div>

                    <button
                      type="submit"
                      id="table-search-btn"
                      className="btn btn-primary px-3"
                      onClick={() => {}}>
                      Search
                    </button>
                  </form>
                </PermissionWrapper>
              </div>
              <div className="card-body">
                <GlobalSearchPNRTable
                  bookingInformation={bookingInformation}
                  bookingInformationLoading={tableDataLoading}
                />
              </div>
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default GlobalSearchPNR;
