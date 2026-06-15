import { AiFillEye } from 'react-icons/ai';
import { Link } from 'react-router-dom';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import { getUrlByTicketFinalStatus } from '../../helpers/urlByTicketFinalStatus';
import { useUserContext } from '../../../context/UserProvider';
import { toast } from 'react-toastify';

const GlobalSearchPNRTable = ({
  bookingInformation,
  bookingInformationLoading = false
}) => {
  const { getAuthorizedMenuByPath } = useUserContext();

  const invoiceRegistryPermissionCode = '1001';

  const hasPermissionByPath = (path) => {
    const componentCodes = getAuthorizedMenuByPath(path)
      ?.componentCodes?.split(',')
      ?.map((c) => c.trim());

    return componentCodes?.includes(invoiceRegistryPermissionCode);
  };

  const NotPermittedForRedirect = () => {
    return (
      <button
        title='Not Permitted'
        type="button"
        className="btn"
        onClick={() => toast.error("You don't have the permission")}
      >
        <AiFillEye className="text-primary fs-3" />
      </button>
    );
  };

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
      headerClasses: 'text-start'
    },
    {
      field: 'supplier',
      headerClasses: 'text-start'
    },
    {
      field: 'supplierPNR',
      headerClasses: 'text-start'
    },
    {
      field: 'airlinePNR',
      headerClasses: 'text-start'
    },
    {
      field: 'bookingDate',
      headerName: 'Booking date & time',
      headerClasses: 'text-start',
      renderCell: ({ value }) =>
        value ? prettyDateTime(value, true) : null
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
        if (!row?.id) return null;

        let redirectUrl = null;
        let redirectPath = null;

        if (!row?.finalStatus) {
          redirectPath = row?.isBusinessTicket
            ? '/invalid-business-tickets'
            : '/invalid-tickets';

          const hasPermission = hasPermissionByPath(redirectPath);

          if (!hasPermission) {
            return <NotPermittedForRedirect />;
          }

          redirectUrl = row?.isBusinessTicket
            ? `/invalid-business-tickets/invoice-registry/${row.id}`
            : `/invalid-tickets/invoice-registry/${row.id}`;
        }

        else {
          redirectUrl = getUrlByTicketFinalStatus(
            row?.finalStatus,
            row?.id,
            true
          );

          redirectPath =
            '/' + redirectUrl?.split('/')?.filter(Boolean)?.[0];

          const hasPermission = hasPermissionByPath(redirectPath);

          if (!hasPermission) {
            return <NotPermittedForRedirect />;
          }
        }

        return (
          <Link to={redirectUrl} title="View Details">
            <AiFillEye className="text-primary fs-3" />
          </Link>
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
