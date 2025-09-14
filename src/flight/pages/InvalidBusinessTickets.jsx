import { useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { AiFillEye } from 'react-icons/ai';
import { Link, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import AdvanceFilter from '../components/Common/AdvanceFilter/AdvanceFilter';
import AdvanceFilterIcon from '../components/Common/AdvanceFilter/AdvanceFilterIcon';
import CustomTable from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import useFlightUpdate from '../hooks/useFlightUpdate';

const InvalidBusinessTickets = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();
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
        `/api/AllTicket/GetAll?GlobalFilterTypeId=16&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
      ),
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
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

  const { mutateAsync: bookingCancelMutation } = useFlightUpdate({
    endpoint: `/api/InvalidTicket/CancelInvalidBooking`,
    onSuccess: () => {
      mutate();
    }
  });

  // supplier booking cancel
  const { mutateAsync: supplierBookingCancelMutation } = useFlightUpdate({
    endpoint: `/api/Booking/BookingCancel`,
    onSuccess: () => {
      mutate();
    }
  });

  const handleBookingCancel = async (id) => {
    if (!id) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to cancel the booking?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      await bookingCancelMutation({
        BookingId: id
      });
    }
  };

  // supplier booking cancel
  const handleSupplierBookingCancel = async (id) => {
    if (!id) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to cancel the booking from supplier?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      await supplierBookingCancelMutation({
        BookingId: id
      });
    }
  };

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
      field: 'bookingDate',
      headerName: 'Booking date & time',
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
      field: 'hasBaggageProtection',
      headerName: 'Baggage Protection'
    },
    {
      field: 'emiAddOns',
      headerName: 'EMI'
    },
    {
      field: 'customerStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingRemarks'
    },
    {
      field: 'ticketingTimeLimit',
      headerName: 'Last Ticketing Time',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : null;
      }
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
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={FlightComponentCode?.ViewInvoiceRegistry}>
              <Link
                to={`/${pathname?.substring(1)}/invoice-registry/${row?.id}`}
                title="View Details">
                <AiFillEye className="text-primary fs-3" />
              </Link>
            </PermissionWrapper>

            <PermissionWrapper
              componentCode={FlightComponentCode?.MarkAsCancelled}>
              <button
                className="btn btn-danger shadow btn-xs p-0 sharp"
                title="Cancel"
                disabled={!row?.hasUpdateAction}
                onClick={() => handleBookingCancel(row?.id)}>
                <i className="fas fa-times"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper
              componentCode={FlightComponentCode?.SupplierBookingCancel}>
              <button
                className="btn btn-secondary shadow btn-xs p-0 sharp"
                title="Supplier Cancel"
                disabled={!row?.hasUpdateAction}
                onClick={() => handleSupplierBookingCancel(row?.id)}>
                <i className="fas fa-times"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Invalid Business Tickets'}
        motherMenu={'Action Center'}
      />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between flex-wrap gap-2">
            <h4 className="card-title">Invalid Business Tickets</h4>
            <div className="d-flex gap-2 align-items-center">
              <AdvanceFilterIcon
                show={show}
                handleShow={handleShow}
                handleClose={handleClose}
              />
            </div>
          </div>
          <div className="card-body custom-table table-container">
            <AdvanceFilter
              show={show}
              setAdvanceSearchQuery={setAdvanceSearchQuery}
              mutate={mutate}
            />
            <CustomTable
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
              columns={columns}
            />

            <TablePagination
              totalPages={allTickets?.data?.totalPages}
              totalRecords={allTickets?.data?.totalRecords}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default InvalidBusinessTickets;
