import { useQuery } from '@tanstack/react-query';
import React, { Fragment } from 'react';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PendingManualTicketTable from '../components/Flight/PendingManualTicketTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

const PendingManualTicket = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all  data
  const {
    isLoading: allPendingManualTicketLoading,
    data: { data: allPendingManualTicketData = {} } = {}
  } = useQuery(
    [
      `/api/PendingManualTicket/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu="Pending Manual Ticket"
        motherMenu="Action Center"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Pending Manual Ticket</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <PendingManualTicketTable
                allPendingManualTicketData={allPendingManualTicketData}
                allPendingManualTicketLoading={allPendingManualTicketLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PendingManualTicket;
