import { AiFillEye } from 'react-icons/ai';
import { Link, useLocation } from 'react-router-dom';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

const RefundRequestsTable = ({
  allRefundRequestData,
  allRefundRequestLoading,
  page,
  size
}) => {
  const { pathname } = useLocation();

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'userId'
    },
    {
      field: 'bookingCode',
      headerName: 'Booking ID'
    },
    {
      field: 'platformType'
    },
    {
      field: 'refundRequestDate',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : 'N/A';
      }
    },
    {
      field: 'fareType',
      headerName: 'Special Fare Type'
    },
    {
      field: 'brandedFare'
    },
    {
      field: 'comboFare'
    },
    {
      field: 'supplierName'
    },
    {
      field: 'supplierPNR'
    },
    {
      field: 'airlinePNR'
    },
    {
      field: 'issueDate',
      headerName: 'Issue Date & Time',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : null;
      }
    },
    {
      field: 'airline'
    },
    {
      field: 'route',
      renderCell: ({ value }) => {
        return value?.split(',')?.map((route, idx) => {
          return (
            <p key={idx + 1} className="m-0">
              {route}
            </p>
          );
        });
      }
    },
    {
      field: 'flightDate',
      renderCell: ({ value }) => {
        return value?.split(',')?.map((date, idx) => {
          return (
            <p key={idx + 1} className="m-0">
              {prettyDateTime(date, true)}
            </p>
          );
        });
      }
    },
    {
      field: 'pax',
      headerName: 'Pax',
      renderCell: ({ value }) => {
        return value?.split(',')?.map((p, i) => {
          return (
            <p key={i + 1} className="m-0">
              {p}
            </p>
          );
        });
      }
    },
    {
      field: 'primaryTravelerName'
    },
    {
      field: 'primaryTravelerPhone'
    },
    {
      field: 'ticketType'
    },
    {
      field: 'tripType'
    },
    {
      field: 'mealAddOns',
      headerName: 'Meal'
    },
    {
      field: 'wheelChairAddOns',
      headerName: 'Wheelchair'
    },
    {
      field: 'travelInsuranceAddOns',
      headerName: 'Travel Insurance'
    },
    {
      field: 'emiAddOns',
      headerName: 'EMI'
    },
    {
      field: 'flightDelayProtection'
    },
    {
      field: 'flightNotification'
    },
    {
      field: 'weatherNotification'
    },
    {
      field: 'esim'
    },
    {
      field: 'customerStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'paymentStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'ticketStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'refundStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'reissueStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <PermissionWrapper
            componentCode={FlightComponentCode?.ViewInvoiceRegistry}>
            <Link
              to={`/${pathname?.substring(1)}/invoice-registry/${row?.id}`}
              title="View Details">
              <AiFillEye className="text-primary fs-3" />
            </Link>
          </PermissionWrapper>
        );
      }
    }
  ];

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={allRefundRequestData?.data}
        tableLoading={allRefundRequestLoading}
      />

      <TablePagination
        totalPages={allRefundRequestData?.totalPages}
        totalRecords={allRefundRequestData?.totalRecords}
      />
    </div>
  );
};

export default RefundRequestsTable;
