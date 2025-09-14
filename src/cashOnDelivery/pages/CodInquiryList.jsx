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
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter, prettyDateTime } from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import codAPI from '../helpers/codAPI';
import useCodCreate from '../hooks/useCodCreate';
import useCodUpdate from '../hooks/useCodUpdate';

const INQUIRY_DECLINED_STATUS = 5;
const INQUIRY_CLOSED_STATUS = 4;

const CodInquiryList = () => {
  const [inquiryIdForDecline, setInquiryIdForDecline] = useState(null);
  const { page, size, searchParam } = useUrlPagination();
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const navigate = useNavigate();

  const { control, handleSubmit, reset } = useForm();

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const { data: { data: inquiryStatus = [] } = {} } = useQuery([
    `/api/CashOnDeliveryInquiry/GetDropdownForInquiryStatus`
  ]);

  const { data: { data: airports = [] } = {} } = useQuery([
    `/api/CommonDropdown/GetDropdownForAirportsWithCode`
  ]);

  const tableColumns = [
    {
      field: 'codBookingId',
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
      headerName: 'Date Of Inquiry',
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
      field: 'deliveryAddress'
    },
    {
      field: 'flightTypeName',
      headerName: 'Flight Type'
    },
    {
      field: 'destinationAirportName',
      headerName: 'Destination Airport'
    },
    {
      field: 'cabinClassName',
      headerName: 'Cabin Class'
    },
    {
      field: 'tripTypeName',
      headerName: 'Trip Type',
      renderCell: ({ value }) => convertToTitleCase(value)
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
      field: 'customerTypeName'
    },
    {
      field: 'nextReminderDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'customerStatusName'
    },
    {
      field: 'inquiryStatusName'
    },
    {
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={FlightComponentCode?.CodInqueryResponseList}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Response"
                onClick={() =>
                  navigate(`/cod-inquiry-list/response/${row?.id}`)
                }>
                <i className="fas fa-reply"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper
              componentCode={FlightComponentCode?.CodInqueryAssign}>
              <button
                className="btn btn-info shadow btn-xs sharp me-1"
                title="Assign"
                disabled={
                  row?.inquiryStatus === INQUIRY_CLOSED_STATUS ||
                  row?.inquiryStatus === INQUIRY_DECLINED_STATUS
                }
                onClick={() => navigate(`/cod-assign?inquiryId=${row?.id}`)}>
                <i className="fas fa-user-plus"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper
              componentCode={FlightComponentCode?.CodInqueryDeclined}>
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

  const searchFields = [
    {
      name: 'CustomerName'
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
      name: 'PhoneNumber',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'DestinationAirportCode',
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code',
        labelKey: 'name'
      }
    },
    {
      name: 'NumberOfTravelers'
    },
    {
      name: 'InquiryStatus',
      controller: SelectInputController,
      inputProps: {
        options: inquiryStatus
      }
    }
  ];

  //#region Inquiry List Queries
  const {
    data: { data: allInquiries = {} } = {},
    isLoading: allInquiriesLoading,
    refetch: allInquiriesRefetch
  } = useQuery([
    `/api/CashOnDeliveryInquiry/GetCashOnDeliveryInquiryList?PageNumber=${page}&PageSize=${size}&RequestCode=${searchParam}&${queryFilters}`
  ]);
  //#endregion

  //#region Inquiry List Mutations
  const { mutateAsync: inquiryDeclineMutationAsync } = useCodUpdate({
    endpoint: `/api/CashOnDeliveryInquiry/CODInqueryStatusUpdateForDeclined?RequestId=${inquiryIdForDecline}`,
    onSuccess: () => {
      allInquiriesRefetch();
    }
  });

  const { mutateAsync: emailEticketMutationAsync } = useCodCreate({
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
    try {
      const { data } = await codAPI(
        `/api/Email/GetCODEmailInfoForInquiryDecline?inquiryId=${id}`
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
  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Inquiry List" motherMenu="Cash on Delivery" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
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

export default CodInquiryList;
