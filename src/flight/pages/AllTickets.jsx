import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AiFillEye } from 'react-icons/ai';
import { Link, useLocation } from 'react-router-dom';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import {
  dateFormatter,
  prettyDateTime,
  timeFormatter
} from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import AdvanceFilter from '../components/Common/AdvanceFilter/AdvanceFilter';
import AdvanceFilterIcon from '../components/Common/AdvanceFilter/AdvanceFilterIcon';
import CustomTable from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';

const AllTickets = () => {
  const { page, size } = useUrlPagination();
  const { pathname } = useLocation();
  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  // get all tickets data
  const {
    mutate,
    data: { data: allTickets = {} } = {},
    isLoading: allTicketsLoading
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/AllTicket/GetAll?GlobalFilterTypeId=1&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      mutate();
    }, 100);

    return () => clearTimeout(timeout);
  }, [page, size, advanceSearchQuery]);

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
      headerName: 'Booking ID'
    },
    {
      field: 'userId'
    },
    {
      field: 'platformType'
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
        return (
          <>
            {value && dateFormatter(value)} <br />
            {value && timeFormatter(value)}
          </>
        );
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
      field: 'ticketType',
      headerClasses: 'text-center'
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
    <div className="all-ticket-page-container">
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Bookings & Tickets"></PageTitle>

      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between flex-wrap gap-2">
            <h4 className="card-title">All Tickets</h4>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <AdvanceFilterIcon
                show={show}
                handleShow={handleShow}
                handleClose={handleClose}
              />
            </div>
          </div>

          <div className="card-body table-container">
            <AdvanceFilter
              show={show}
              setAdvanceSearchQuery={setAdvanceSearchQuery}
              mutate={mutate}
            />
            <CustomTable
              columns={columns}
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
            />

            <TablePagination
              totalPages={allTickets?.data?.totalPages}
              totalRecords={allTickets?.data?.totalRecords}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllTickets;
