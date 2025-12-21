import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { tansactionConfirmation } from '../../../flight/helpers/swalConfirmations';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useAdminPanelUpdate from '../../hooks/useAdminPanelUpdate';

const PaymentTransactionTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  handleOpenModal = () => {},
  setTransactionLogData = () => {}
}) => {
  const [transactionIdForRetry, setTransactionIdForRetry] = useState(null);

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
      field: 'bookingCode',
      headerName: <>Booking Id</>
    },
    {
      field: 'serviceName'
    },

    {
      field: 'transactionDate',
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'transactionNumber'
    },

    { field: 'voucherTypeCode', headerName: <>Voucher Code</> },
    { field: 'voucherTypeName', headerName: <>Voucher Name</> },
    { field: 'postedByUserName', headerName: <>Posted By</> },
    {
      field: 'postingDate',
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'requestBody',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <JsonViewerForRequestAndResponseBody
              onClick={() => {
                handleOpenModal();
                setTransactionLogData(value);
              }}
            />
          </div>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'responseBody',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <JsonViewerForRequestAndResponseBody
              onClick={() => {
                handleOpenModal();
                setTransactionLogData(value);
              }}
            />
          </div>
        ) : (
          <span>N/A</span>
        );
      }
    },

    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i
              className={`fa fa-circle ${
                row?.transactionNumber ? 'text-success' : 'text-warning'
              } me-1`}
            />
            {convertToTitleCase(row?.status)}
          </div>
        );
      }
    },
    {
      field: 'remarks',
      headerName: <>Remarks</>
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Retry transaction"
              disabled={row?.transactionNumber}
              onClick={() =>
                paymentTransactionHandler(row?.transactionRequestId)
              }>
              <i className="fa-solid fa-rotate-right"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // Mutation
  const { mutate: paymentTransactionMutate } = useAdminPanelUpdate({
    endpoint: `/api/Accounting/AccountingTransactionPostingRetry`,
    idempotencyKey: transactionIdForRetry,
    onSuccess: () => {
      Swal.fire({
        title: 'Successful!',
        text: 'This transaction has been posted.',
        icon: 'success'
      });
    },
    onSettled: () => {
      setTransactionIdForRetry(null);
      refetch();
    }
  });

  // Handler
  const paymentTransactionHandler = (transactionRequestId) => {
    if (transactionRequestId) {
      setTransactionIdForRetry(transactionRequestId);
      tansactionConfirmation().then((result) => {
        if (result.isConfirmed) {
          paymentTransactionMutate({ transactionRequestId });
        } else {
          setTransactionIdForRetry(null);
        }
      });
    }
  };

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

function JsonViewerForRequestAndResponseBody({
  title = 'Click to View Log',
  onClick = () => {}
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="btn btn-primary shadow btn-xs sharp me-1">
      <i className="fa-solid fa-eye"></i>
    </button>
  );
}

export default PaymentTransactionTable;
