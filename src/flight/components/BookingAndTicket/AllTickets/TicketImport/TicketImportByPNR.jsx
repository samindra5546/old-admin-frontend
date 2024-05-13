import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import {
  getCurrentUTCMaxDate,
  getCurrentUTCMinDate
} from '../../../../../utilities/dateFormatter';
import { convertHyphenatedToTitleCase } from '../../../../../utilities/helperUtils';
import {
  validateDate,
  validateEmail
} from '../../../../../utilities/validationUtils';
import flightAPI from '../../../../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../../../../helpers/validationMessageHandler';
import useFlightCreate from '../../../../hooks/useFlightCreate';
import CustomLoading from '../../../SharedLayouts/CustomLoading';
import PageTitle from '../../../SharedLayouts/PageTitle';
import BookingTicketForm from './BookingTicketForm';
import TicketPNRSearchForm from './TicketPNRSearchForm';

const TicketImportByPNR = () => {
  const [searchBody, setSearchBody] = useState({});
  const { pathname } = useLocation();
  const { bookingId = '', parentMenu = '' } = useParams();
  const navigate = useNavigate();

  const pathSegments = pathname.split('/');
  const lastPath = pathSegments[pathSegments?.length - 1];
  const isReissue = lastPath === 'mark-as-reissued';

  const {
    data: { data: { data: ticketInfo = {}, message: supplierError } = {} } = {},
    mutate: ticketInfoMutation,
    isLoading: ticketInfoLoading,
    isError
  } = useMutation(
    (payload) => {
      const searchQuery = Object.entries(payload)
        .filter((query = []) => Boolean(query[1]))
        .map(([key, value]) => `${key}=${value}`)
        .join('&');
      return flightAPI(
        `/api/AllTicket/GetTicketInfoFromSupplierGateway?BookingId=${bookingId}&${searchQuery}`
      );
    },
    {
      onError: handleOnErrorValidationMessage,
      onSuccess: ({ data }) => setFormValue(data)
    }
  );

  //#region Ticket Import Form
  const isAdultAvailable = ticketInfo?.passengerDetails?.some(
    (pax) => pax?.passengerType === 'ADT'
  );
  const isChildAvailable = ticketInfo?.passengerDetails?.some(
    (pax) => pax?.passengerType === 'CHD' || pax?.passengerType === 'CNN'
  );
  const isInfantAvailable = ticketInfo?.passengerDetails?.some(
    (pax) => pax?.passengerType === 'INF'
  );

  const ticketImportSchema = yup.object({
    bookingCode: yup.string().required('Booking Code is required'),
    ticketStatus: yup.string().required('Ticket Status is required'),
    ticketIssueDate: validateDate()
      .required('Ticket Issue Date is required')
      .max(getCurrentUTCMaxDate(), 'Must be less than current date time'),
    supplierPNR: yup.string().required('Supplier PNR is required'),
    airlinePNR: yup.string().required('Airline PNR is required'),
    tripTypeId: yup
      .number()
      .typeError('Trip Type is required')
      .required('Trip Type is required'),
    invoiceIds: yup
      .array()
      .when('$checkIfReissue', (_, schema) =>
        isReissue && !ticketInfo?.isDraftData
          ? schema.min(1, 'Invoice IDs are required')
          : schema.notRequired()
      )
      .transform((p) => p?.map((item) => item?.id))
      .test({
        name: 'defaultInvoiceCannotCoExistWithOtherInvoices',
        message: 'Default invoice cannot co-exist with other invoices',
        test: (value) => {
          return !(value?.includes(0) && value?.length > 1);
        }
      }),
    passengerDetails: yup
      .array()
      .of(
        yup.object({
          passengerName: yup.string().required('Passenger Name is required'),
          passengerType: yup.string().required('Passenger Type is required'),
          isLeadPax: yup.boolean(),
          email: yup
            .string()
            .when('isLeadPax', (value, schema) =>
              value[0] === true
                ? validateEmail().required('Email is required')
                : schema.notRequired()
            ),
          phoneNumber: yup
            .string()
            .when('isLeadPax', (value, schema) =>
              value[0] === true
                ? schema.required('Phone number is required')
                : schema.notRequired()
            ),
          countryCode: yup.string().required('Country code is required'),
          eTicketNumber: yup.string().required('E-Ticket Number is required'),
          importBasePurchasePrice: yup
            .number()
            .required('Base Purchase Price is required'),
          importTaxPurchasePrice: yup
            .number()
            .required('Tax Purchase Price is required')
        })
      )
      .required('Passenger Details are required'),
    flightDetails: yup
      .array()
      .of(
        yup.object({
          originAirportId: yup
            .number()
            .typeError('Origin Airport is required')
            .required('Origin Airport is required'),
          destinationAirportId: yup
            .number()
            .typeError('Destination Airport is required')
            .required('Destination Airport is required')
            .test({
              name: 'different-airport',
              message: 'Must be different from Origin Airport',
              test: (value, ctx) => {
                return `${value}` !== `${ctx.parent.originAirportId}`;
              }
            }),
          depatureDate: validateDate()
            .required('Departure Date is required')
            .min(
              getCurrentUTCMinDate(),
              'Date must be greater than current date-time'
            ),
          arivalDate: validateDate()
            .required('Arrival Date is required')
            .min(
              yup.ref('depatureDate'),
              'Arrival date must be greater than departure date'
            ),
          airlineId: yup
            .number()
            .typeError('Airline is required')
            .required('Airline is required'),
          flightNumber: yup.string().required('Flight Number is required'),
          cabinClassId: yup
            .number()
            .typeError('Cabin Class is required')
            .required('Cabin Class is required'),
          bookingClass: yup.string().required('Booking Class is required'),
          airlineModel: yup.string().required('Airline Model is required'),
          travelTime: yup.string().required('Travel Time is required'),
          isReturning: yup.boolean().required('Is Returning is required'),
          group: yup
            .number()
            .typeError('Group is required')
            .required('Group is required'),
          adultBaggageUnit: yup
            .string()
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isAdultAvailable ? !!value : true;
            }),
          adultBaggageAmount: yup
            .number()
            .transform((p, o) => (o === '' ? null : p))
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isAdultAvailable ? value !== null : true;
            }),
          childBaggageUnit: yup
            .string()
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isChildAvailable ? !!value : true;
            }),
          childBaggageAmount: yup
            .number()
            .transform((p, o) => (o === '' ? null : p))
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isChildAvailable ? value !== null : true;
            }),
          infantBaggageUnit: yup
            .string()
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isInfantAvailable ? !!value : true;
            }),
          infantBaggageAmount: yup
            .number()
            .transform((p, o) => (o === '' ? null : p))
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isInfantAvailable ? value !== null : true;
            })
        })
      )
      .required('Flight Details are required')
  });

  const { control, handleSubmit, setValue } = useForm({
    mode: 'all',
    resolver: yupResolver(ticketImportSchema)
  });

  const setFormValue = ({ data }) => {
    setValue('bookingCode', data?.bookingCode);
    setValue('ticketStatus', data?.ticketStatus);
    setValue('ticketIssueDate', data?.ticketIssueDate);
    setValue('supplierPNR', data?.supplierPNR);
    setValue('airlinePNR', data?.airlinePNR);
    setValue('tripTypeId', data?.tripTypeId);
    setValue('passengerDetails', data?.passengerDetails);
    setValue('flightDetails', data?.flightDetails);
    setValue('invoiceIds', []);
  };
  //#endregion

  //#region Ticket Issue Form
  const { mutate: ticketIssueMutation, isLoading: ticketIssueMutationLoading } =
    useFlightCreate({
      endpoint: `/api/AllTicket/${
        isReissue
          ? 'TicketStatusUpdateForReIssue'
          : 'TicketStatusUpdateForIssue'
      }`,
      onSuccess: () => {
        navigate(`/${parentMenu}`, { replace: true });
      }
    });

  const handleMarkReissued = async (data) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'Current booking details will be replaced permanently!',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      data['bookingId'] = ticketInfo?.bookingId;
      ticketIssueMutation(data);
      // console.log(data);
    }
  };

  const onSearchSubmit = (data) => {
    setSearchBody(data);
    ticketInfoMutation(data);
  };
  //#endregion

  return (
    <div>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Action Center"
        subMenus={[
          'Invoice Registry',
          `${convertHyphenatedToTitleCase(lastPath)}`
        ]}
        isBack={true}
      />

      <div className="card ticket-action-container">
        <div className="card-header gap-3">
          <h5 className="m-0">Ticket Import by PNR</h5>
        </div>
        <div className="card-body">
          <TicketPNRSearchForm
            onSearch={onSearchSubmit}
            isDisabled={ticketInfoLoading}
          />

          <div className={`ticket-details-container visible`}>
            <hr />
            {!!searchBody?.SupplierPnr && isError && (
              <div className="alert alert-warning" role="alert">
                Failed to import ticket with provided PNR
              </div>
            )}

            {!!supplierError && !isError && (
              <div className="alert alert-warning" role="alert">
                {supplierError}
              </div>
            )}

            {ticketInfoLoading ? (
              <CustomLoading fullscreen={false} />
            ) : (
              !!ticketInfo?.bookingId && (
                <form onSubmit={handleSubmit(handleMarkReissued)}>
                  <BookingTicketForm
                    control={control}
                    formSubmissionLoading={ticketIssueMutationLoading}
                    ticketInfo={ticketInfo}
                    isReissue={isReissue}
                  />
                </form>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketImportByPNR;

