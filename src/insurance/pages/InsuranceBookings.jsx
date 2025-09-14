import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../utilities/dateFormatter';
import insuranceAPI from '../helpers/insuranceAPI';
import useInsuranceCreate from '../hooks/useInsuranceCreate';
import useInsuranceUpdate from '../hooks/useInsuranceUpdate';

const InsuranceBookings = () => {
  const { page, size, searchParam } = useUrlPagination();
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const navigate = useNavigate();

  const { control, handleSubmit, reset } = useForm();

  //#region Insurance Booking Queries
  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
  ]);

  const { data: { data: paymentStatusOptions = [] } = {} } = useQuery([
    '/api/Booking/GetDropdownForPaymentStatus'
  ]);

  const searchFields = [
    {
      name: 'Name',
      label: 'Customer Name'
    },
    {
      name: 'DestinationCountryId',
      label: 'Destination Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'FromDate',
      controller: DatePickerController
    },
    {
      name: 'ToDate',
      controller: DatePickerController
    },
    {
      name: 'PaymentStatus',
      controller: SelectInputController,
      inputProps: {
        options: paymentStatusOptions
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
      field: 'destinationCountryName',
      headerName: 'Destination Country'
    },
    {
      field: 'journeyDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'returnDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'numberOfTravelers',
      headerName: 'Traverlers Number',
      bodyClasses: 'text-center'
    },
    {
      field: 'supplierName'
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
      field: 'netInvoiceAmount',
      headerName: 'Total Invoice Amount'
    },
    {
      field: 'totalPaidAmount'
    },
    {
      field: 'totalDueAmount'
    },
    {
      field: 'bookingStatus'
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
              onClick={() => navigate(`/insurance-booking-setup/${row?.id}`)}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="Cancel"
              onClick={() => handleBookingCancel(row?.id)}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        );
      }
    }
  ];
  //#endregion

  const { mutateAsync: declineBookingMutationAsync } = useInsuranceUpdate({
    endpoint: '/api/Booking/InsuranceBookingStatusUpdate',
    onSuccess: () => refetchAllBookings()
  });

  const { mutateAsync: emailEticketMutationAsync } = useInsuranceCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true,
    onSuccess: () => {}
  });

  const handleBookingCancel = async (id) => {
    if (!id) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to cancel the request?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      await declineBookingMutationAsync({
        id
      });
      await handleDeclineMailSend(id);
    }
  };

  const handleDeclineMailSend = async (id) => {
    if (!id) return;

    try {
      const { data } = await insuranceAPI(
        `/api/Email/GetEmailInfoForBookingCancel?bookingId=${id}`
      );

      const payload = {};
      payload['subject'] = data?.data?.subject;
      payload['body'] = data?.data?.htmlBody;
      payload['to'] = data?.data?.to;
      payload['cc'] = data?.data?.cc;

      await emailEticketMutationAsync(payload);
    } catch (error) {
      Swal.fire({
        title: 'Something went wrong',
        text:
          error?.response?.data?.message ??
          'Email template not found, Please set the template.',
        icon: 'error'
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
                <h4 className="card-title">Travel Insurance Booking List</h4>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceBookings;
