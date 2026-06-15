import { AiFillEye } from 'react-icons/ai';
import { Link, useLocation } from 'react-router-dom';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import {
  dateFormatter,
  prettyDateTime
} from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import copyToClipboard from '../../helpers/copyToClipboard';
import CommaSeparateValueRender from '../Common/TableComponents/CommaSeparateValueRender';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

const ReissueRequestsTable = ({
  allReissueRequestsData,
  allReissueRequestsLoading,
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
      field: 'userId',
      headerName: 'User ID'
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
      field: 'reissueRequestMethod'
    },
    {
      field: 'reissueRequestDate',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : 'N/A';
      }
    },
    {
      field: 'expectedFlightDate',
      renderCell: ({ value }) => {
        return value ? dateFormatter(value) : 'N/A';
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
      field: 'bookingChangeRemarks',
      headerName: <>Remarks</>,
      renderCell: ({ value }) => (
        <div className="d-flex justify-content-between gap-2">
          <span title={value?.toString() || ''}>
            {`${value?.toString()?.length > 20 ? `${value?.slice(0, 20)}...` : value || ''}`}
          </span>
          {
            <button
              disabled={!value}
              type="button"
              title="Click to copy"
              onClick={() => copyToClipboard(value)}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fa-solid fa-copy"></i>
            </button>
          }
        </div>
      )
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
        data={allReissueRequestsData?.data}
        tableLoading={allReissueRequestsLoading}
      />

      <TablePagination
        totalPages={allReissueRequestsData?.totalPages}
        totalRecords={allReissueRequestsData?.totalRecords}
      />
    </div>
  );
};

export default ReissueRequestsTable;
