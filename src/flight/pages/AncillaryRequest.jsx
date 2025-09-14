import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import JsonRequestResponseLogViewer from '../../common/components/TableComponents/JsonRequestResponseViewer';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import PageTitle from '../components/SharedLayouts/PageTitle';
import flightAPI from '../helpers/flightAPI';
import { defaultConfirmation } from '../helpers/swalConfirmations';
import useFlightCreate from '../hooks/useFlightCreate';

const AncillaryRequest = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const [searchQueryFilters, setSearchQueryFilter] = useState('');

  const { control, handleSubmit, reset, watch, setValue } = useForm();

  const serviceTypeId = watch('ancillaryService');
  const [ancillaryRequestId, setAncillaryRequestId] = useState(null);

  //.........getting Transaction Posting Status Data.........//
  const { data: { data: transactionPostingStatusData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceRequestStatus'
  ]);

  const { data: { data: serviceCoverageTypes = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForAncillaryServiceCoverageTypes?Id=${serviceTypeId}`
    ],
    {
      enabled: !!serviceTypeId
    }
  );

  const { data: { data: serviceTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAncillaryServiceTypes'
  ]);

  const { data: { data: requestTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForRequestType'
  ]);

  const searchFields = [
    {
      name: 'requestType',
      controller: ReactSelectInputController,
      inputProps: {
        options: requestTypes,
        isClearable: true
      }
    },
    {
      name: 'ancillaryService',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceTypes,
        isClearable: true
      }
    },
    {
      name: 'ancillaryServiceCoverage',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceCoverageTypes,
        isClearable: true
      }
    },
    {
      name: 'status',
      controller: ReactSelectInputController,
      inputProps: {
        options: transactionPostingStatusData
      }
    },
    {
      name: 'bookingCode'
    }
  ];

  const submitActionButtons = [
    {
      id: 1,
      title: ' Search',
      name: 'view',
      className: 'btn btn-primary px-3',
      permissionCode: FlightComponentCode.View
    }
  ];

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'bookingCode'
    },

    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'referenceId'
    },

    { field: 'uniquePassengerCode' },
    { field: 'uniquePassengerName' },
    {
      field: 'ancillaryServiceCoverageTypeName',
      headerName: 'Coverage Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'ancillaryServiceTypeName',
      headerName: 'Service Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'requestTypeName',
      headerName: 'Request Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'requestBody',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center justify-content-between">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <JsonRequestResponseLogViewer
              logData={value}
              title={'Ancillary Log Viewer - Request Body'}
            />
          </div>
        ) : (
          <div>N/A</div>
        );
      }
    },
    {
      field: 'responseBody',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center justify-content-between">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <JsonRequestResponseLogViewer
              logData={value}
              title={'Ancillary Log Viewer - Response Body'}
            />
          </div>
        ) : (
          <div>N/A</div>
        );
      }
    },
    {
      field: 'isSuccess',
      headerName: 'Status',
      renderCell: ({ value }) => {
        return (
          <div className={`${value ? 'text-success' : 'text-danger'}`}>
            {value ? 'Success' : 'Failed'}
          </div>
        );
      }
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Retry request"
              disabled={row?.isSuccess}
              onClick={() => ancillaryRequestRetryHandler(row?.id)}>
              <i className="fa-solid fa-rotate-right"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  const {
    mutate,
    data: { data: { data: ancillaryRequestData = {} } = {} } = {},
    isLoading: ancillaryRequestLoading
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/AncillaryRequest/GetAllAncillaryRequest?PageNumber=${page}&PageSize=${size}&${searchQueryFilters}`
      ),
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  useEffect(() => {
    !serviceTypeId && setValue('ancillaryServiceCoverage', null);
  }, [serviceTypeId]);

  useEffect(() => {
    mutate();
  }, [searchQueryFilters, page, size]);

  const { mutate: ancillaryRequestRetryMutate } = useFlightCreate({
    endpoint: `/api/AncillaryRequest/Retry/${ancillaryRequestId}`,
    idempotencyKey: ancillaryRequestId,
    onSuccess: () => {
      Swal.fire({
        title: 'Successful!',
        text: 'This ancillary request has been submitteAncillaryRequest/Retryd.',
        icon: 'success'
      });
    },
    onSettled: () => {
      setAncillaryRequestId(null);
      mutate();
    }
  });

  const ancillaryRequestRetryHandler = (requestId) => {
    if (requestId) {
      setAncillaryRequestId(requestId);
      defaultConfirmation(
        'Do you want to retry this request',
        'Yes, retry!'
      ).then((result) => {
        if (result.isConfirmed) {
          ancillaryRequestRetryMutate();
        } else {
          setAncillaryRequestId(null);
        }
      });
    }
  };

  return (
    <>
      <PageTitle activeMenu="Ancillary Request" motherMenu="Action Center" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <h4 className="card-title">Ancillary Request List</h4>
            <FilterFormBuilder
              control={control}
              handleSubmit={handleSubmit}
              reset={reset}
              show
              setQueryFilters={setSearchQueryFilter}
              searchFields={searchFields}
              filterButtonText="Search"
              z
              submitActionButtons={submitActionButtons}
              mutate={mutate}
              disableButtons={ancillaryRequestLoading}
            />
          </div>

          <div className="card-body table-container">
            <SimpleTableBuilder
              columns={columns}
              data={ancillaryRequestData?.data}
              tableLoading={ancillaryRequestLoading}
            />
            <TablePagination
              totalPages={ancillaryRequestData?.totalPages}
              totalRecords={ancillaryRequestData?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default AncillaryRequest;
