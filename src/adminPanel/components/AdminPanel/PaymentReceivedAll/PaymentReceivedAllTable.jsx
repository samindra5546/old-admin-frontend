import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import AttachmentViewTableCell from '../../../../common/components/TableComponents/AttachmentViewTableCell';
import { AdminComponentCode } from '../../../../constants/PermissionComponentCode';
import CustomTable from '../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import {
  convertToTitleCase,
  formatNum
} from '../../../../utilities/helperUtils';

const PaymentReceivedAllTable = ({
  data,
  dataLoading,
  page,
  size,
  modalShowHandler,
  setId
}) => {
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
      field: 'requestCode',
      headerName: 'Request Id'
    },
    {
      field: 'requestDate',
      headerName: 'Request Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },

    {
      field: 'serviceName',
      headerName: 'Service Name',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'customerEmail'
    },
    {
      field: 'phone',
      headerName: 'Booking Contact No '
    },
    {
      field: 'bookingDate',
      headerName: 'Booking Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'paymentDate',
      headerName: 'Payment Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    { field: 'createByUserName', headerName: 'Payment Received By' },
    {
      field: 'attachmentUrl',
      headerName: 'Attachment',
      renderCell: ({ value }) => {
        return <AttachmentViewTableCell href={value} />;
      }
    },
    { field: 'paymentMethodName', headerName: 'Payment Mode' },
    {
      field: 'paymentAmount',
      headerName: 'Payment Amount',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    { field: 'paymentReference', headerName: 'Payment Reference' },
    { field: 'remarks', headerName: 'Remarks' },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <PermissionWrapper componentCode={AdminComponentCode.SendEmail}>
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Send Email"
              disabled={row?.transactionNumber}
              onClick={() => {
                setId(row?.id);
                modalShowHandler(true);
              }}>
              <i className="fa-solid fa-envelope"></i>
            </button>
          </div>
        </PermissionWrapper>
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

export default PaymentReceivedAllTable;
