import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { GroupFareComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import groupFareAPI from '../helpers/groupFareAPI';
import useGroupFareCreate from '../hooks/useGroupFareCreate';
import useGroupFareUpdate from '../hooks/useGroupFareUpdate';

const INQUIRY_DECLINED_STATUS = 2;
const INQUIRY_CLOSED_STATUS = 4;

const GroupFareInquiryList = () => {
  const [inquiryIdForDecline, setInquiryIdForDecline] = useState(null);
  const { page, size, searchParam } = useUrlPagination();
  const [queryFilters, setQueryFilters] = useState('');
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const { control, handleSubmit, reset } = useForm();

  const tableColumns = [
    {
      field: 'groupFareBookingId',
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
      field: 'dateofInquiry',
      headerName: 'Date Of Inquiry',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'requestCode',
      headerName: 'Request Code'
    },
    {
      field: 'phone',
      headerName: 'Contact Number'
    },
    {
      field: 'tripTypeName',
      headerName: 'Travel Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'originAirportName',
      headerName: 'From'
    },
    {
      field: 'destinationAirportName',
      headerName: 'To'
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
      renderCell: ({ value }) => `${value} Person`
    },
    {
      field: 'cabinClassName',
      headerName: 'Class'
    },
    {
      field: 'customerType'
    },
    {
      field: 'nextReminderDate',
      renderCell: ({ value }) => dateFormatter(value, true)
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
                navigate(`/group-fare-inquiry-request-response/${row?.id}`)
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
              onClick={() => navigate(`/group-fare-booking-setup/${row?.id}`)}>
              <i className="fas fa-calendar-plus"></i>
            </button>
            <PermissionWrapper
              componentCode={GroupFareComponentCode.InquiryDeclined}>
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
  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/Common/DropdownForAirports'
  ]);

  const { data: { data: inquiryResponseStatus = [] } = {} } = useQuery([
    '/api/Inquiry/DropdownForInquiryStatus'
  ]);

  const searchFields = [
    {
      name: 'customerName'
    },
    {
      label: 'Contact Number',
      name: 'PhoneNumber',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'NumberOfTravelers',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'DestinationAirportCode',
      label: 'Destination Airport',
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'JourneyFromDate',
      controller: DatePickerController
    },
    {
      name: 'JourneyToDate',
      controller: DatePickerController
    },
    {
      name: 'ReturnFromDate',
      controller: DatePickerController
    },
    {
      name: 'ReturnToDate',
      controller: DatePickerController
    },
    {
      name: 'inquiryStatus',
      label: 'Inquiry Status',
      required: true,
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
    `/api/Inquiry/GetGroupFareInquiryList?RequestCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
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
  const { mutateAsync: inquiryDeclineMutationAsync } = useGroupFareUpdate({
    endpoint: `/api/Inquiry/UpdateGroupFareInqueryStatusForDeclined?bookingGroupFareId=${inquiryIdForDecline}`,
    onSuccess: () => {
      allInquiriesRefetch();
    }
  });

  const { mutateAsync: emailEticketMutationAsync } = useGroupFareCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true,
    onSuccess: () => {}
  });

  const handleInquiryDecline = async (id) => {
    if (!id) return;
    setInquiryIdForDecline(id);

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to decline the inquiry?',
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
      const { data } = await groupFareAPI(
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

      <PermissionWrapper componentCode={GroupFareComponentCode.View}>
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

export default GroupFareInquiryList;
