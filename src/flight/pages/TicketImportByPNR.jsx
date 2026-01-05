import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import {
  getCurrentUTCMaxDate,
  getCurrentUTCMinDate
} from '../../utilities/dateFormatter';
import { convertHyphenatedToTitleCase } from '../../utilities/helperUtils';
import { validateDate, validateEmail } from '../../utilities/validationUtils';
import BookingTicketForm from '../components/BookingAndTicket/AllTickets/TicketImport/BookingTicketForm';
import TicketPNRSearchForm from '../components/BookingAndTicket/AllTickets/TicketImport/TicketPNRSearchForm';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import flightAPI from '../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';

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
    // Using mutation for GET request
    (payload) => {
      return flightAPI(
        `/api/AllTicket/GetTicketInfoFromSupplierGateway?BookingId=${bookingId}&${new URLSearchParams(payload).toString()}`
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

  const kgValidator = () =>
    yup
      .string()
      .nullable()
      .test('contains-kg', 'Non negative number and include "KG"', (value) => {
        if (!value) return true;
        const [numStr, unit] = value.trim().split(/\s+/);
        const num = Number(numStr);
        if (isNaN(num)) return false;
        if (num < 0) return false;
        return unit === 'KG';
      });

  const piecesValidator = () =>
    yup
      .string()
      .nullable()
      .test('pieces-format', 'Invalid pieces format', function (value) {
        if (!value) return true;

        const [numStr, unit] = value.trim().split(/\s+/);
        const num = Number(numStr);

        if (isNaN(num)) {
          return this.createError({
            message: 'Must start with a number'
          });
        }
        if (num < 0) {
          return this.createError({
            message: 'Must be non negative number'
          });
        }
        if (num === 1 && unit !== 'PC') {
          return this.createError({
            message: 'Must include "PC"'
          });
        }
        if (num > 1 && unit !== 'PCS') {
          return this.createError({
            message: 'Must include "PCS"'
          });
        }
        return true;
      });

  const ticketImportSchema = yup.object().shape({
    bookingCode: yup.string().trim().required('Booking Code is required'),
    ticketStatus: yup.string().trim().required('Ticket Status is required'),
    ticketIssueDate: validateDate()
      .required(
        isReissue
          ? 'Ticket Reissue Date is required'
          : 'Ticket Issue Date is required'
      )
      .max(getCurrentUTCMaxDate(), 'Must be less than current date time'),
    supplierPNR: yup.string().trim().required('Supplier PNR is required'),
    airlinePNR: yup.string().trim().required('Airline PNR is required'),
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
    passengerDetails: yup.array().of(
      yup.object().shape({
        passengerName: yup
          .string()
          .trim()
          .required('Passenger Name is required'),
        passengerType: yup
          .string()
          .trim()
          .required('Passenger Type is required'),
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
        countryCode: yup.string().trim().required('Country code is required'),
        eTicketNumber: yup
          .string()
          .trim()
          .max(50, "E-Ticket Number can't be longer than 50 characters")
          .required('E-Ticket Number is required'),
        importBasePurchasePrice: yup
          .number()
          .required('Base Purchase Price is required'),
        importTaxPurchasePrice: yup
          .number()
          .required('Tax Purchase Price is required')
      })
    ),
    flightDetails: yup
      .array()
      .of(
        yup
          .object()
          .shape({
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
            departureDate: validateDate()
              .required('Departure Date is required')
              .min(
                getCurrentUTCMinDate(),
                'Date must be greater than current date-time'
              ),
            arivalDate: validateDate()
              .required('Arrival Date is required')
              .min(
                yup.ref('departureDate'),
                'Arrival date must be greater than departure date'
              ),
            airlineId: yup
              .number('Airline is required')
              .transform((p, o) => (!o ? null : p))
              .required('Airline is required'),
            flightNumber: yup
              .string()
              .trim()
              .required('Flight Number is required'),
            cabinClassId: yup
              .number()
              .typeError('Cabin Class is required')
              .required('Cabin Class is required'),
            bookingClass: yup
              .string()
              .trim()
              .required('Booking Class is required'),
            airlineModel: yup
              .string()
              .trim()
              .required('Airline Model is required'),
            travelTime: yup.string().trim().required('Travel Time is required'),
            originTerminal: yup
              .string()
              .trim()
              .required('Origin Terminal is required'),
            destinationTerminal: yup
              .string()
              .required('Destination Terminal is required'),
            techStops: yup
              .number()
              .transform((p, o) => (o === '' ? null : p))
              .notRequired(),
            journeyGroup: yup
              .number()
              .typeError('Journey group is required')
              .required('Journey group is required')
              .min(1, 'Journey group is required'),
            adultCarryOnBaggageInKg: kgValidator(),
            adultCarryOnBaggageInPieces: piecesValidator(),
            adultCheckInBaggageInKg: kgValidator(),
            adultCheckInBaggageInPieces: piecesValidator(),
            childCarryOnBaggageInKg: kgValidator(),
            childCarryOnBaggageInPieces: piecesValidator(),
            childCheckInBaggageInKg: kgValidator(),
            childCheckInBaggageInPieces: piecesValidator()
          })
          .test('adult-carry-on-required', '', function (value) {
            if (!isAdultAvailable) return true;
            if (
              value?.adultCarryOnBaggageInKg ||
              value?.adultCarryOnBaggageInPieces
            ) {
              return true;
            }
            return this.createError({
              path: `${this.path}.adultCarryOnBaggageInKg`,
              message: 'Either Adult cabin baggage amount or pieces is required'
            });
          })
          .test('adult-checkin-required', '', function (value) {
            if (!isAdultAvailable) return true;
            if (
              value?.adultCheckInBaggageInKg ||
              value?.adultCheckInBaggageInPieces
            ) {
              return true;
            }
            return this.createError({
              path: `${this.path}.adultCheckInBaggageInKg`,
              message:
                'Either Adult check-in baggage amount or pieces is required'
            });
          })
          .test('child-carry-on-required', '', function (value) {
            if (!isChildAvailable) return true;

            if (
              value?.childCarryOnBaggageInKg ||
              value?.childCarryOnBaggageInPieces
            ) {
              return true;
            }
            return this.createError({
              path: `${this.path}.childCarryOnBaggageInKg`,
              message: 'Either Child cabin baggage amount or pieces is required'
            });
          })
          .test('child-checkin-required', '', function (value) {
            if (!isChildAvailable) return true;

            if (
              value?.childCheckInBaggageInKg ||
              value?.childCheckInBaggageInPieces
            ) {
              return true;
            }
            return this.createError({
              path: `${this.path}.childCheckInBaggageInKg`,
              message:
                'Either Child check-in baggage amount or pieces is required'
            });
          })
      )
      .min(1, 'Minimum one flight segment is required')
  });

  const { control, handleSubmit, setValue, trigger } = useForm({
    mode: 'onChange',
    resolver: yupResolver(ticketImportSchema)
  });

  const watchedFlightDetails = useWatch({
    control,
    name: 'flightDetails'
  });

  useEffect(() => {
    if (!watchedFlightDetails) return;

    watchedFlightDetails.forEach((_, index) => {
      trigger([
        `flightDetails.${index}.adultCarryOnBaggageInKg`,
        `flightDetails.${index}.adultCarryOnBaggageInPieces`,
        `flightDetails.${index}.adultCheckInBaggageInKg`,
        `flightDetails.${index}.adultCheckInBaggageInPieces`,
        `flightDetails.${index}.childCarryOnBaggageInKg`,
        `flightDetails.${index}.childCarryOnBaggageInPieces`,
        `flightDetails.${index}.childCheckInBaggageInKg`,
        `flightDetails.${index}.childCheckInBaggageInPieces`
      ]);
    });
  }, [watchedFlightDetails, trigger]);

  const setFormValue = ({ data }) => {
    setValue('bookingCode', data?.bookingCode);
    setValue('ticketStatus', data?.ticketStatus);
    setValue('ticketIssueDate', data?.ticketIssueDate);
    setValue('supplierPNR', data?.supplierPNR);
    setValue('airlinePNR', data?.airlinePNR);
    setValue('tripTypeId', data?.tripTypeId);
    setValue('passengerDetails', data?.passengerDetails);
    setValue(
      'flightDetails',
      data?.flightDetails?.length ? data?.flightDetails : [{}]
    );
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
      idempotencyKey: bookingId,
      onSuccess: () => {
        navigate(`/${parentMenu}`, { replace: true });
      }
    });

  const handleMarkReissued = async (data) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'Current booking details will be replaced permanently!',
      showCancelButton: true,
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      data['bookingId'] = ticketInfo?.bookingId;
      data['id'] = ticketInfo?.bookingId;
      ticketIssueMutation(data);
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
