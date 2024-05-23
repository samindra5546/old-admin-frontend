import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import CRMAdvanceFilterIcon from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilterIcon';
import CRMAdvanceFilter from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilter';
import { useQuery } from '@tanstack/react-query';
import CRMAllInProgressRequestsTable from '../../../components/CRMAllInProgressRequests/CRMAllInProgressRequestsTable';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';

const CRMAllInProgressRequests = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();
  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  const {
    data: { data: allInProgressRequestData = {} } = {},
    isLoading: allInProgressRequestIsLoading,
    refetch: refetchAllUnAssignedRequest
  } = useQuery(
    [
      `/api/Support/GetInProgressRequest?SupportCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  return (
    <>
      <PageTitle
        activeMenu="In-Progress Requests"
        motherMenu="All Support"
      />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">In-Progress Requests List</h4>
          <div className="d-flex gap-2 align-items-center">
            <TableSearchBar placeholderText={'Enter Support Id'} />
            <CRMAdvanceFilterIcon
              show={show}
              handleShow={handleShow}
              handleClose={handleClose}
            />
          </div>
        </div>
        <div>
          <CRMAdvanceFilter
            show={show}
            setAdvanceSearchQuery={setAdvanceSearchQuery}
          />
        </div>
        <div className="card-body table-container">
          <CRMAllInProgressRequestsTable
            data={allInProgressRequestData}
            dataLoading={allInProgressRequestIsLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchAllUnAssignedRequest}
          />
        </div>
      </div>
    </>
  );
};

export default CRMAllInProgressRequests;
