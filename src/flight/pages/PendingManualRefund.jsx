import { useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import AdvanceFilter from '../components/Common/AdvanceFilter/AdvanceFilter';
import AdvanceFilterIcon from '../components/Common/AdvanceFilter/AdvanceFilterIcon';
import PendingManualRefundTable from '../components/Flight/PendingManualRefundTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';

const PendingManualRefund = () => {
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  //getting all  data
  const {
    mutate,
    isLoading: allPendingManualRefundLoading,
    data: { data: { data: allPendingManualRefundData = {} } = {} } = {}
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/AllTicket/GetAll?GlobalFilterTypeId=18&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
      ),
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      mutate();
    }, 100);

    return () => clearTimeout(timeout);
  }, [page, size, advanceSearchQuery]);

  return (
    <Fragment>
      <PageTitle
        activeMenu="Pending Manual Refund"
        motherMenu="Action Center"
      />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Pending Manual Refund</h4>
                <div className="d-flex gap-2 align-items-center">
                  <AdvanceFilterIcon
                    show={show}
                    handleShow={handleShow}
                    handleClose={handleClose}
                  />
                </div>
              </div>
              <div className="card-body">
                <AdvanceFilter
                  show={show}
                  setAdvanceSearchQuery={setAdvanceSearchQuery}
                  mutate={mutate}
                />
                <PendingManualRefundTable
                  allPendingManualRefundData={allPendingManualRefundData}
                  allPendingManualRefundLoading={allPendingManualRefundLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                />
              </div>
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default PendingManualRefund;
