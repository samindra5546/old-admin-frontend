import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../utilities/helperUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import InsuranceRequestTable from '../components/Flight/InsuranceRequestTable';
import PageTitle from '../components/SharedLayouts/PageTitle';

const InsuranceRequest = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const [status, setStatus] = useState(1);

  //.........getting Transaction Posting Status Data.........//
  const { data: { data: transactionPostingStatusData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceRequestStatus',
    status
  ]);

  const {
    data: { data: insuranceRequestData = {} } = {},
    isLoading: insuranceRequestLoading,
    refetch: refetchInsuranceRequest
  } = useQuery(
    [
      `/api/Insurance/GetAllTravelInsuranceRequest?PageNumber=${page}&PageSize=${size}&bookingCode=${searchParam}&Status=${status}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );
  return (
    <>
      <PageTitle activeMenu="Insurance Request" motherMenu="Payment" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">Insurance Request List</h4>
          <div className="d-flex gap-2 align-items-center flex-wrap">
            <div>
              <select
                className="form-select"
                id="val-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}>
                {transactionPostingStatusData?.length ? (
                  transactionPostingStatusData.map(
                    ({ name = '', id = 0, hidden = false }) => (
                      <option value={id} key={id} hidden={hidden}>
                        {convertToTitleCase(name)}
                      </option>
                    )
                  )
                ) : (
                  <option value="" disabled className="text-center">
                    No options available
                  </option>
                )}
              </select>
            </div>
            <TableSearchBar placeholderText={'Enter booking code'} />
          </div>
        </div>

        <div className="card-body table-container">
          <InsuranceRequestTable
            data={insuranceRequestData}
            dataLoading={insuranceRequestLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchInsuranceRequest}
          />
        </div>
      </div>
      </PermissionWrapper>
    </>
  );
};

export default InsuranceRequest;
