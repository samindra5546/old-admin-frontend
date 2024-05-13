import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import PhoneNumberInputController from '../../common/components/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import CustomTable from '../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import flightAPI from '../../flight/helpers/flightAPI';
import {
  dateFormatter,
  getCurrentUTCMinDate
} from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import { validateDate } from '../../utilities/validationUtils';
import InquiryRequestSearch from '../components/Inquiry/Response/InquiryRequestSearch';
import SendInquiryResponseEmail from '../components/Inquiry/Response/SendInquiryResponseEmail';
import useGroupFareUpdate from '../hooks/useGroupFareUpdate';

const INQUIRY_DECLINED_STATUS = 2;
const INQUIRY_CLOSED_STATUS = 4;

const GroupFareInquiryRequestResponse = () => {
  const { inquiryId = 0 } = useParams();
  const [idForEmail, setIdForEmail] = useState(false);
  const { page, size } = useUrlPagination();
  const [bookingIdQuery, setBookingIdQuery] = useState(inquiryId);
  const [bookingCodeQuery, setBookingCodeQuery] = useState('');
  const [responseForUpdate, setResponseForUpdate] = useState(null);

  const handleBookingCodeChange = (code = '') => {
    setBookingCodeQuery(code);
    setBookingIdQuery(0);
  };

  //#region Inquiry Response Forms
  const inquiryResponseSchema = yup
    .object({
      originAirportCode: yup
        .string()
        .required('From airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.destinationAirportCode !== value;
          }
        ),
      destinationAirportCode: yup
        .string()
        .required('To airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.originAirportCode !== value;
          }
        ),
      cabinClassId: yup
        .number('Class is required')
        .transform((p, o) => (o === '' ? null : p))
        .integer('Class must be a whole number')
        .required('Class is required'),
      tripType: yup
        .number('Trip type is required')
        .transform((p, o) => (o === '' ? null : p)),
      journeyDate: validateDate().required('The field cannot be left blank.'),
      returnDate: validateDate().when('tripType', (value, schema) => {
        return value[0] !== 1
          ? schema
              .required('Return date is required')
              .min(yup.ref('journeyDate'), 'Must be greater than journey date')
          : schema.notRequired();
      }),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers is required')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .required('Number of travellers is required'),
      inquiryResponseDto: yup
        .object({
          inquiryStatus: yup
            .number('Inquiry Status is required')
            .required('Inquiry Status is required')
            .transform((p, o) => (o === '' ? null : p)),
          responseMessage: yup
            .string()
            .trim()
            .required('Response message is required')
            .max(200, 'Response message should be less than 200 characters'),
          nextReminderDate: yup
            .string()
            .when('inquiryStatus', (value, schema) =>
              value[0] !== INQUIRY_CLOSED_STATUS &&
              value[0] !== INQUIRY_DECLINED_STATUS
                ? validateDate()
                    .required('Next reminder date is required')
                    .min(
                      getCurrentUTCMinDate(),
                      'Must be greater than current date time'
                    )
                : schema.notRequired()
            )
        })
        .required()
    })
    .required();

  const { control, handleSubmit, setValue, reset, watch, clearErrors } =
    useForm({
      resolver: yupResolver(inquiryResponseSchema),
      mode: 'all',
      defaultValues: { inquiryResponseDto: { id: 0 } }
    });

  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/Common/DropdownForAirports'
  ]);

  const { data: { data: tripTypes = [] } = {} } = useQuery([
    '/api/Inquiry/GetDropdownForTripType'
  ]);

  const tripTypesData = tripTypes.map((type) => {
    return {
      id: type.id,
      name: convertToTitleCase(type.name)
    };
  });

  const tripType = watch('tripType');

  useEffect(() => {
    if (`${tripType}` === '1') {
      setValue('returnDate', null);
    }
  }, [tripType]);

  const { data: { data: cabinClasses = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForCabinClasses'],
    async () => {
      const { data } = await flightAPI(
        '/api/CommonDropdown/DropdownForCabinClasses'
      );
      return data;
    }
  );

  const { data: { data: inquiryResponseStatus = [] } = {} } = useQuery([
    '/api/Inquiry/DropdownForInquiryResponseStatus'
  ]);

  const journeyFormDate = watch('journeyDate');

  const formInputs = [
    {
      name: 'customerName',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'email',
      label: 'Customer Email',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'phone',
      label: 'Customer Phone',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode',
        readOnly: true
      }
    },
    {
      name: 'tripType',
      label: 'Travel Type',
      controller: SelectInputController,
      inputProps: {
        options: tripTypesData
      }
    },
    {
      name: 'originAirportCode',
      label: 'From',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'To',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'journeyDate',
      required: true,
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        min: new Date()
      }
    },
    {
      name: 'returnDate',
      controller: DatePickerController,
      required: Boolean(`${tripType}` !== '1'),
      inputProps: {
        dateOnly: true,
        min: journeyFormDate,
        readOnly: `${tripType}` === '1'
      }
    },
    {
      name: 'numberOfTravelers',
      required: true,
      inputProps: {
        type: 'number'
      }
    },

    {
      name: 'cabinClassId',
      label: 'Class',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
      }
    },
    {
      name: 'inquiryResponseDto.nextReminderDate',
      label: 'Next Reminder Date',
      required:
        watch('inquiryResponseDto.inquiryStatus') !==
        `${INQUIRY_CLOSED_STATUS}`,
      controller: DatePickerController,
      inputProps: {
        min: new Date(),
        max: journeyFormDate
          ? new Date(journeyFormDate).setHours(23, 59, 59)
          : null,
        readOnly:
          watch('inquiryResponseDto.inquiryStatus') ===
          `${INQUIRY_CLOSED_STATUS}`
      }
    },
    {
      name: 'inquiryResponseDto.inquiryStatus',
      label: 'Status',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: inquiryResponseStatus
      }
    },
    {
      name: 'inquiryResponseDto.responseMessage',
      label: 'Response Message',
      required: true,
      controller: TextAreaInputController
    }
  ];

  const inquiryStatus = watch('inquiryResponseDto.inquiryStatus');
  useEffect(() => {
    if (inquiryStatus === `${INQUIRY_CLOSED_STATUS}`) {
      setValue('inquiryResponseDto.nextReminderDate', null);
      clearErrors('inquiryResponseDto.nextReminderDate');
      return;
    }
  }, [inquiryStatus]);

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      if (data[el.name]) {
        setValue(el.name, data[el.name]);
      }
    });
  };

  const setInquiryResponseFormValues = (data) => {
    setValue('inquiryResponseDto.id', data?.id);
    setValue('inquiryResponseDto.inquiryStatus', data?.inquiryStatusId);
    setValue('inquiryResponseDto.responseMessage', data?.responseMessage);
    setValue('inquiryResponseDto.nextReminderDate', data?.nextReminderDate);

    window.scrollTo({
      behavior: 'smooth',
      top: 600
    });
  };
  //#endregion

  //#region Group Fare Inquiry Request Response Queries
  const {
    data: { data: inquiryRequestDetails = {} } = {},
    isLoading: inquiryRequestDetailsLoading,
    refetch: refetchInquiryRequestDetails
  } = useQuery(
    [
      `/api/Inquiry/GetGroupFareBookingInfoForInquiryResponse?BookingId=${bookingIdQuery}&BookingCode=${bookingCodeQuery}`,
      bookingIdQuery,
      bookingCodeQuery
    ],
    {
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  const {
    data: { data: allInquiryRequestResponseHistory = {} } = {},
    isLoading: allInquiryRequestResponseHistoryLoading,
    refetch: refetchAllInquiryRequestResponseHistory
  } = useQuery([
    `/api/Inquiry/GetGroupFareBookingInquiryResponseList?RequestId=${bookingIdQuery}&RequestCode=${bookingCodeQuery}&PageNumber=${page}&PageSize=${size}`
  ]);

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'responseDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'responseMessage'
    },
    {
      field: 'nextReminderDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'inquiryStatus',
      headerName: 'Status'
    },
    {
      field: 'action',
      headerName: 'Actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ index, row }) => {
        return index === 0 ? (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Edit"
              disabled={
                row?.id === responseForUpdate?.id ||
                inquiryRequestDetails?.inquiryStatus ===
                  INQUIRY_CLOSED_STATUS ||
                inquiryRequestDetails?.inquiryStatus === INQUIRY_DECLINED_STATUS
              }
              onClick={() => {
                setResponseForUpdate(row);
                setInquiryResponseFormValues(row);
                clearErrors();
              }}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-warning shadow btn-xs sharp"
              title="Send Email"
              onClick={() => setIdForEmail(inquiryId)}>
              <i className="fas fa-envelope"></i>
            </button>
          </div>
        ) : (
          ''
        );
      }
    }
  ];
  //#endregion

  //#region Inquiry Response Mutations

  const handleFormReset = () => {
    reset();
    setResponseForUpdate(null);
    setFormValues(inquiryRequestDetails);
  };

  const {
    mutate: inquiryResponseMutation,
    isLoading: inquiryResponseMutationLoading
  } = useGroupFareUpdate({
    endpoint: '/api/Inquiry/UpdateGroupFareBookingAndResponseData',
    onSuccess: async () => {
      await refetchInquiryRequestDetails();
      handleFormReset();
      refetchAllInquiryRequestResponseHistory();
    }
  });

  const handleFormSubmit = (data) => {
    data['id'] = inquiryRequestDetails?.id;
    data['inquiryResponseDto'].bookingId = inquiryRequestDetails?.id;

    inquiryResponseMutation(data);
  };

  //#endregion

  return (
    <div>
      <PageTitle
        isBack
        subMenus={['Inquiry Request Response']}
        activeMenu="Inquiry List"
        motherMenu="Inquiry & Bookings"
      />

      <InquiryRequestSearch
        bookingCodeQuery={inquiryRequestDetails?.requestCode}
        bookingDate={inquiryRequestDetails?.requestDate}
        handleBookingCodeChange={handleBookingCodeChange}
      />

      {!bookingIdQuery && !bookingCodeQuery ? (
        <div className="card alert alert-warning" role="alert">
          <p className="m-0">
            Provide <strong>Request ID</strong> to get booking info
          </p>
        </div>
      ) : inquiryRequestDetailsLoading ? (
        <div className="card alert alert-warning" role="alert">
          <CustomLoading fullscreen={false} />
        </div>
      ) : (
        <div>
          {!inquiryRequestDetails?.requestCode ? (
            <div className="card alert alert-danger" role="alert">
              <p className="m-0">
                Booking with provided <strong>Request ID</strong> is not found
              </p>
            </div>
          ) : (
            <>
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Package Inquiry Info</h4>
                </div>
                <div className="card-body">
                  {inquiryRequestDetailsLoading ? (
                    <CustomLoading fullscreen={false} />
                  ) : (
                    <form onSubmit={handleSubmit(handleFormSubmit)}>
                      <SimpleFormBuilder
                        isSingleColumn
                        control={control}
                        formInputs={formInputs}
                        disableInputs={
                          inquiryRequestDetails?.inquiryStatus ===
                            INQUIRY_CLOSED_STATUS ||
                          inquiryRequestDetails?.inquiryStatus ===
                            INQUIRY_DECLINED_STATUS
                        }
                      />

                      <SimpleFormActions
                        isSingleColumn
                        saveText="Save Response"
                        onFormReset={handleFormReset}
                        onUpdateReset={() =>
                          setInquiryResponseFormValues(responseForUpdate)
                        }
                        isUpdating={responseForUpdate?.id}
                        isLoading={inquiryResponseMutationLoading}
                        disableActions={
                          inquiryRequestDetails?.inquiryStatus ===
                            INQUIRY_CLOSED_STATUS ||
                          inquiryRequestDetails?.inquiryStatus ===
                            INQUIRY_DECLINED_STATUS
                        }
                      />
                    </form>
                  )}
                </div>
              </div>
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Inquiry History List</h4>
                </div>
                <div className="card-body">
                  <CustomTable
                    columns={tableColumns}
                    data={allInquiryRequestResponseHistory?.data}
                    tableLoading={allInquiryRequestResponseHistoryLoading}
                  />

                  <TablePagination
                    totalPages={allInquiryRequestResponseHistory?.totalPages}
                    totalRecords={
                      allInquiryRequestResponseHistory?.totalRecords
                    }
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {!!idForEmail && (
        <SendInquiryResponseEmail
          open={true}
          handleClose={() => setIdForEmail(false)}
          inquiryResponseId={idForEmail}
        />
      )}
    </div>
  );
};

export default GroupFareInquiryRequestResponse;

