import { AiFillEye } from 'react-icons/ai';
import { Link, useLocation } from 'react-router-dom';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import CommaSeparateValueRender from '../Common/TableComponents/CommaSeparateValueRender';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

const EscalatedTicketsTable = ({
  allFailedBookingData,
  allFailedBookingLoading,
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
      field: 'supplierPNR',
      headerName: (
        <span>
          Supplier <br />
          PNR
        </span>
      )
    },
    {
      field: 'airlinePNR',
      headerName: (
        <span>
          Airline <br />
          PNR
        </span>
      )
    },
    {
      field: 'bookingDate',
      headerName: (
        <span>
          Booking <br /> date &<br />
          time
        </span>
      ),
      renderCell: ({ value }) => {
        return prettyDateTime(value, true);
      }
    },
    {
      field: 'airline',
      headerName: 'Airline'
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
      field: 'primaryTravelerName',
      headerName: (
        <span>
          Primary <br /> Traveler <br /> Name
        </span>
      )
    },
    {
      field: 'primaryTravelerPhone',
      headerName: (
        <span>
          Primary <br /> Traveler <br /> Phone
        </span>
      )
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
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <PermissionWrapper
          componentCode={FlightComponentCode?.ViewInvoiceRegistry}>
          <Link
            to={`/${pathname?.substring(1)}/invoice-registry/${row?.id}`}
            title="View Details">
            <AiFillEye className="text-primary fs-3" />
          </Link>
        </PermissionWrapper>
      )
    }
  ];
  return (
    <div>
      <div className="table-container">
        <CustomTable
          columns={columns}
          data={allFailedBookingData?.data}
          tableLoading={allFailedBookingLoading}
        />

        <TablePagination
          totalPages={allFailedBookingData?.totalPages}
          totalRecords={allFailedBookingData?.totalRecords}
        />
      </div>
    </div>
  );
};

export default EscalatedTicketsTable;
