import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import ManuallyIssuedTicketsTable from './ManuallyIssuedTicketsTable';
import AdvanceFilterIcon from '../../Common/AdvanceFilter/AdvanceFilterIcon';
import AdvanceFilter from '../../Common/AdvanceFilter/AdvanceFilter';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';

const ManuallyIssuedTickets = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  //getting all data
  const {
    isLoading: allExpiredBookingLoading,
    data: { data: allExpiredBookingData = {} } = {}
  } = useQuery(
    [
      `/api/ManuallyIssuedTicket/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );
  return (
    <Fragment>
      <PageTitle
        activeMenu="Manually Issued Tickets"
        motherMenu="Bookings & Tickets"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Manually Issued Tickets</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText={'Enter booking id'} />
                <AdvanceFilterIcon
                  show={show}
                  handleShow={handleShow}
                  handleClose={handleClose}
                />
              </div>
            </div>
            <div>
              <AdvanceFilter
                show={show}
                setAdvanceSearchQuery={setAdvanceSearchQuery}
              />
            </div>
            <div className="card-body">
              <ManuallyIssuedTicketsTable
                allExpiredBookingData={allExpiredBookingData}
                allExpiredBookingLoading={allExpiredBookingLoading}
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

export default ManuallyIssuedTickets;
