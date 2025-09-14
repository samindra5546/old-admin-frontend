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
import greetingsAPI from '../helpers/greetingsAPI';
import useGreetingsCreate from '../hooks/useGreetingsCreate';

const INQUIRY_DECLINED_STATUS = 2;
const INQUIRY_CLOSED_STATUS = 4;

const GreetingsInquiryList = () => {
  const [inquiryIdForDecline, setInquiryIdForDecline] = useState(null);
  const [queryFilters, setQueryFilters] = useState('');
  const [show, setShow] = useState(false);
  const { page, size, searchParam } = useUrlPagination();
  const navigate = useNavigate();

  const { control, handleSubmit, reset } = useForm();

  const tableColumns = [
    {
      field: 'greetingsBookingId',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'customerName',
      headerName: 'Personal Info',
      renderCell: ({ value, row }) => (
        <>
          {value}
          {!!row?.email && (
            <>
              <br />
              <small>{row.email}</small>
            </>
          )}
        </>
      )
    },
    {
      field: 'requestDate',
      headerName: 'Date of Inquiry',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'requestCode',
      headerName: 'Request Id'
    },
    {
      field: 'phone',
      headerName: 'Contact Number'
    },
    {
      field: 'flightNumber'
    },
    {
      field: 'flightDate',
      renderCell: ({ value }) => dateFormatter(value)
    },
    {
      field: 'airportName',
      headerName: 'Airport'
    },
    {
      field: 'numberOfTravelers',
      headerName: 'Traverlers Number',
      bodyClasses: 'text-center'
    },
    {
      field: 'customerTypeName',
      headerName: 'Customer Type'
    },
    {
      field: 'nextReminderDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'inquiryStatusName',
      headerName: 'Inquiry Status'
    },
    {
      field: 'customerStatusName',
      headerName: 'Customer Status'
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
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Response"
              onClick={() =>
                navigate(`/greetings-inquiry-request-response/${row?.id}`)
              }>
              <i className="fas fa-reply"></i>
            </button>
            <button
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Booking"
              disabled={
                row?.inquiryStatus === INQUIRY_CLOSED_STATUS ||
                row?.inquiryStatus === INQUIRY_DECLINED_STATUS
              }
              onClick={() => navigate(`/greetings-booking-setup/${row?.id}`)}>
              <i className="fas fa-calendar-plus"></i>
            </button>
            <PermissionWrapper
              componentCode={MeetAndGreetComponentCode.InquiryDeclined}>
              <button
                className="btn btn-danger shadow btn-xs sharp"
                title="Decline"
                disabled={
                  row?.inquiryStatus === INQUIRY_CLOSED_STATUS ||
                  row?.inquiryStatus === INQUIRY_DECLINED_STATUS
                }
                onClick={() => handleInquiryDecline(row?.id)}>
                <i className="fas fa-times"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  //#region Inquiry List Queries
  const { data: { data: inquiryResponseStatus = [] } = {} } = useQuery([
    '/api/Inquiry/GetDropdownForInquiryStatus'
  ]);

  const searchFields = [
    {
      name: 'CustomerName'
    },
    {
      name: 'FlightNumber'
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
      name: 'InquiryStatus',
      controller: SelectInputController,
      inputProps: {
        options: inquiryResponseStatus
      }
    }
  ];

  const {
    data: { data: allInquiries = {} } = {},
    isLoading: allInquiriesLoading,
    refetch: allInquiriesRefetch
  } = useQuery([
    `/api/Inquiry/GetAll?RequestCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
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
  //#endregion

  //#region Inquiry List Mutations
  const { mutateAsync: inquiryDeclineMutationAsync } = useGreetingsCreate({
    endpoint: `/api/Inquiry/GreetingInqueryStatusUpdateForDeclined?GreetingBookingId=${inquiryIdForDecline}`,
    onSuccess: () => {
      allInquiriesRefetch();
    }
  });

  const { mutateAsync: emailEticketMutationAsync } = useGreetingsCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true,
    onSuccess: () => {}
  });

  const handleInquiryDecline = async (id) => {
    if (!id) return;
    setInquiryIdForDecline(id);

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to decline the request?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      await inquiryDeclineMutationAsync();
      await handleDeclineMailSend(id);
    }

    setInquiryIdForDecline(null);
  };

  const handleDeclineMailSend = async (id) => {
    if (!id) return;

    try {
      const { data } = await greetingsAPI(
        `/api/Email/GetEmailInfoForInquiryDecline?bookingId=${id}`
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

    setInquiryIdForDecline(null);
  };
  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Inquiry List" motherMenu="Inquiry & Bookings" />

      <PermissionWrapper componentCode={MeetAndGreetComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Inquiry List</h4>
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

          <div className="card-body table-container">
            <CustomTable
              columns={tableColumns}
              data={allInquiries?.data}
              tableLoading={allInquiriesLoading}
            />

            <TablePagination
              totalPages={allInquiries?.totalPages}
              totalRecords={allInquiries?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default GreetingsInquiryList;
