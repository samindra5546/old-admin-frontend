import { AiFillEye } from 'react-icons/ai';
import { Link, useLocation } from 'react-router-dom';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import CommaSeparateValueRender from '../Common/TableComponents/CommaSeparateValueRender';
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
      field: 'otherPlatformType'
    },
    {
      field: 'refundRequestMethod'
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
      field: 'comboReferenceCode',
      headerName: 'Combo Fare',
      renderCell: ({ value }) =>
        value ? (
          <div>
            Yes
            <span className="" style={{ fontSize: '10px' }}>
              ({value})
            </span>
          </div>
        ) : (
          'No'
        )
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
      renderCell: ({ value }) => <CommaSeparateValueRender data={value} />
    },
    {
      field: 'flightDate',
      renderCell: ({ value }) => (
        <CommaSeparateValueRender data={value} isDate />
      )
    },
    {
      field: 'pax',
      headerName: 'Pax',
      renderCell: ({ value }) => <CommaSeparateValueRender data={value} />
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
      field: 'seatAddOns',
      headerName: 'Seat'
    },
    {
      field: 'extraBaggageAddOns',
      headerName: 'Extra Baggage'
    },
    {
      field: 'healthCoverage',
      headerName: 'Travel Insurance'
    },
    {
      field: 'refundProtection'
    },
    {
      field: 'baggageProtection'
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
      field: 'lounge',
      renderCell: ({ value }) => (value || 'N/A')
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
      field: 'action',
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
