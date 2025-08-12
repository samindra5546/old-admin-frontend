import { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import JsonRequestResponseLogViewer from '../../../common/components/TableComponents/JsonRequestResponseViewer';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import { defaultConfirmation } from '../../helpers/swalConfirmations';
import useFlightCreate from '../../hooks/useFlightCreate';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

const InsuranceRequestTable = ({ data, dataLoading, page, size, refetch }) => {
  const [insuranceRequestId, setInsuranceRequestId] = useState(null);

  // Mutation
  const { mutate: insuranceRequestRetryMutate } = useFlightCreate({
    endpoint: `/api/insurance/retry/${insuranceRequestId}`,
    idempotencyKey: insuranceRequestId,
    onSuccess: () => {
      Swal.fire({
        title: 'Successful!',
        text: 'This insurance request has been submitted.',
        icon: 'success'
      });
    },
    onSettled: () => {
      setInsuranceRequestId(null);
      refetch();
    }
  });

  // Handler
  const insuranceRequestRetryHandler = (requestId) => {
    if (requestId) {
      setInsuranceRequestId(requestId);
      defaultConfirmation(
        'Do you want to retry this request',
        'Yes, retry!'
      ).then((result) => {
        if (result.isConfirmed) {
          insuranceRequestRetryMutate();
        } else {
          setInsuranceRequestId(null);
        }
      });
    }
  };

  // Table Columns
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
      field: 'commonSupplierName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'insuranceType',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'requestType'
    },
    {
      field: 'requestBody',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center justify-content-between">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <JsonRequestResponseLogViewer
              logData={value}
              title={'Insurance Log Viewer - Request Body'}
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
              title={'Insurance Log Viewer - Response Body'}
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
              onClick={() => insuranceRequestRetryHandler(row?.id)}>
              <i className="fa-solid fa-rotate-right"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />
      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default InsuranceRequestTable;
