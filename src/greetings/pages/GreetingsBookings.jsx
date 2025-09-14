import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { MeetAndGreetComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter, prettyDateTime } from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import useGreetingsUpdate from '../hooks/useGreetingsUpdate';
import SendCancelBookingEmail from './SendCancelBookingEmail';

const BOOKING_CANCELED_STATUS = 3;

const GreetingsBookings = () => {
  const { page, size, searchParam } = useUrlPagination();
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const navigate = useNavigate();
  const [bookingId, setBookingId] = useState(null);
  const [isCancelBooking, setIsCancelBooking] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { control, handleSubmit, reset } = useForm();

  //#region Greetings Booking Queries
  const { data: { data: paymentStatus = [] } = {} } = useQuery([
    '/api/Booking/GetDropdownForPaymentStatus'
  ]);

  const paymentStatusOptions = paymentStatus.map((item) => ({
    id: item?.id,
    name: convertToTitleCase(item?.name)
  }));

  const { data: { data: bookingStatus = [] } = {} } = useQuery([
    '/api/Booking/GetDropdownForBookingStatus'
  ]);

  const { data: { data: assigneesOptions = [] } = {} } = useQuery([
    '/api/Assignee/DropdownForGreetingAssignees'
  ]);

  const searchFields = [
    {
      name: 'AssigneeId',
      controller: SelectInputController,
      inputProps: {
        options: assigneesOptions
      }
    },
    {
      name: 'FromDate',
      controller: DatePickerController,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'ToDate',
      controller: DatePickerController,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999)
      }
    },
    {
      name: 'PaymentStatus',
      controller: SelectInputController,
      inputProps: {
        options: paymentStatusOptions
      }
    },
    {
      name: 'BookingStatus',
      controller: SelectInputController,
      inputProps: {
        options: bookingStatus
      }
    }
  ];
  const {
    data: { data: allBookings = {} } = {},
    isLoading: allBookingsLoading,
    refetch: refetchAllBookings
  } = useQuery([
    `/api/Booking/GetAll?RequestCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
  ]);

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL No',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'requestCode',
      headerName: 'Request Id'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'requestDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'customerName'
    },
    {
      field: 'phone',
      headerName: 'Customer Phone'
    },
    {
      field: 'email',
      headerName: 'Customer Email'
    },
    {
      field: 'flightNumber'
    },
    {
      field: 'flightDate',
      renderCell: ({ value }) => dateFormatter(value)
    },
    {
      field: 'numberOfTravelers',
      headerName: 'Traverlers Number',
      bodyClasses: 'text-center'
    },
    {
      field: 'assigneeName'
    },
    {
      field: 'netInvoiceAmount',
      headerName: 'Total Service Amount'
    },
    {
      field: 'totalPaidAmount'
    },
    {
      field: 'totalDueAmount'
    },
    {
      field: 'paymentStatusName',
      headerName: 'Payment Status',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingStatusName',
      headerName: 'Booking Status',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'customerStatusName',
      headerName: 'Customer Status',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'refundStatusName',
      headerName: 'Refund Status',
      renderCell: ({ value }) => (value ? convertToTitleCase(value) : 'N/A')
    },
    {
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Edit"
              onClick={() => navigate(`/greetings-booking-setup/${row?.id}`)}>
              <i className="fas fa-edit"></i>
            </button>
            <PermissionWrapper
              componentCode={MeetAndGreetComponentCode.BookingCancel}>
              <button
                className="btn btn-danger shadow btn-xs sharp"
                title="Cancel"
                disabled={row?.bookingStatus === BOOKING_CANCELED_STATUS}
                onClick={() => {
                  handleBookingCancel(row?.id);
                  setBookingId(row?.id);
                }}>
                <i className="fas fa-times"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];
  //#endregion

  const { mutateAsync: declineBookingMutationAsync } = useGreetingsUpdate({
    endpoint: '/api/Booking/GreetingBookingStatusUpdate',
    onSuccess: () => {
      refetchAllBookings();
      setIsCancelBooking(true);
      setModalOpen(true);
    }
  });

  const handleBookingCancel = async (id) => {
    if (!id) return;

    const { isConfirmed, value } = await Swal.fire({
      title: 'Do you want to cancel the request?',
      input: 'text',
      inputValidator: (result) => !result && 'You need to write something!',
      inputPlaceholder: 'Type cancel remarks here',
      inputAttributes: {
        autocapitalize: 'off'
      },
      text: 'Please type cancel remarks',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed && value) {
      await declineBookingMutationAsync({
        id: id,
        cancelRemarks: value
      });
    }
  };

  return (
    <div>
      <PageTitle activeMenu="Booking List" motherMenu="Inquiry & Bookings" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-block">
              <div className="d-flex justify-content-between">
                <h4 className="card-title">Booking List</h4>
                <div className="d-flex gap-2 align-items-center">
                  <TableSearchBar placeholderText="Enter Request ID" />
                  <button
                    className={`action-btn-rounded ${
                      show ? 'bg-danger' : 'bg-primary'
                    }`}
                    onClick={toggleFilterMenu}>
                    <i
                      className={`fa ${
                        show ? 'fa-times' : 'fa-filter'
                      } text-white fs-5 d-block`}
                    />
                  </button>
                </div>
              </div>

              <FilterFormBuilder
                control={control}
                handleSubmit={handleSubmit}
                reset={reset}
                show={show}
                searchFields={searchFields}
                setQueryFilters={setQueryFilters}
              />
            </div>

            <div className="card-body">
              <div className="table-container">
                <CustomTable
                  columns={tableColumns}
                  data={allBookings?.data ?? []}
                  tableLoading={allBookingsLoading}
                />
              </div>

              <TablePagination
                totalPages={allBookings?.totalPages}
                totalRecords={allBookings?.totalRecords}
              />

              <SendCancelBookingEmail
                bookingId={bookingId}
                modalOpen={modalOpen}
                isCancelBooking={isCancelBooking}
                handleClose={() => {
                  setBookingId(null);
                  setModalOpen(false);
                }}
                setIsCancelBooking={setIsCancelBooking}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GreetingsBookings;
