import { AiFillEye } from 'react-icons/ai';
import { Link } from 'react-router-dom';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import { getUrlByTicketFinalStatus } from '../../helpers/urlByTicketFinalStatus';

const GlobalSearchPNRTable = ({
  bookingInformation,
  bookingInformationLoading = false
}) => {

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'bookingCode',
      headerName: 'Booking ID'
    },
    {
      field: 'uniqueTransactionId',
      headerClasses: 'text-start',
    },
    {
      field: 'supplier',
      headerClasses: 'text-start',
    },
    {
      field: 'supplierPNR',
      headerClasses: 'text-start',
    },
    {
      field: 'airlinePNR',
      headerClasses: 'text-start',
    },
    {
      field: 'bookingDate',
      headerName: 'Booking date & time',
      headerClasses: 'text-start',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : null;
      }
    },
    {
      field: 'finalStatusName',
      headerName: 'Current Status',
      headerClasses: 'text-start',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        console.log('row', row);
        return (
          <PermissionWrapper
            componentCode={FlightComponentCode?.ViewInvoiceRegistry}>
            <Link
              to={getUrlByTicketFinalStatus(row?.finalStatus, row?.id, true)}
              title="View Details">
              <AiFillEye className="text-primary fs-3" />
            </Link>
          </PermissionWrapper>
        );
      }
    }
  ];

  return (
    <div className="table-container custom-table">
      <CustomTable
        columns={columns}
        data={bookingInformation || []}
        tableLoading={bookingInformationLoading}
      />
    </div>
  );
};

export default GlobalSearchPNRTable;
