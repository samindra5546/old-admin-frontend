import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';
import { validateEmail } from '../../../../../utilities/validationUtils';
import useFlightCreate from '../../../../hooks/useFlightCreate';
import CustomLoading from '../../../SharedLayouts/CustomLoading';
import PageTitle from '../../../SharedLayouts/PageTitle';
import SplitTicketFormContainer from './SplitTicketFormContainer';
import SplitTicketNumberForm from './SplitTicketNumberForm';

const SplitTicket = () => {
  const [totalTickets, setTotalTickets] = useState(1);
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const splitTicketValidationSchema = yup.object().shape({
    splitTicket: yup.array().of(
      yup
        .object()
        .shape({
          supplierPnr: yup
            .string()
            .required('Supplier PNR is required')
            .matches(/^[a-zA-Z0-9\s]+$/, 'Special characters are not allowed'),
          airlinePnr: yup
            .string()
            .required('Airline PNR is required')
            .matches(/^[a-zA-Z0-9\s]+$/, 'Special characters are not allowed'),
          nextAction: yup
            .number()
            .transform((p, o) => (o === '' ? null : p))
            .typeError('Next action must be a number')
            .required('Next action is required'),
          invoiceIds: yup
            .array()
            .when('nextAction', (nextAction, schema) =>
              nextAction !== 2
                ? schema.notRequired()
                : schema.min(1, 'Invoice IDs are required')
            )
            .transform((p) => p?.map((item) => item?.id))
            .test({
              name: 'defaultInvoiceCannotCoExistWithOtherInvoices',
              message: 'Default invoice cannot co-exist with other invoices',
              test: (value, context) => {
                if (context?.parent?.nextAction === 2) {
                  return !(value?.includes(0) && value?.length > 1);
                }
                return true;
              }
            }),
          passengersInfoSplitETicket: yup
            .array()
            .of(
              yup.object().shape({
                bookingPassengerId: yup
                  .number()
                  .required('Booking Passenger ID is required'),
                isLeadPax: yup.boolean().required('Is Lead Pax is required'),
                email: yup
                  .string()
                  .when('isLeadPax', (value, schema) =>
                    value[0] === true
                      ? validateEmail().required(
                          'Email is required for lead passenger'
                        )
                      : schema.notRequired()
                  ),
                phone: yup
                  .string()
                  .when('isLeadPax', (value, schema) =>
                    value[0] === true
                      ? schema.required(
                          'Phone number is required for lead passenger'
                        )
                      : schema.notRequired()
                  )
              })
            )
            .test(
              'atLeastOnePassenger',
              'At least one passenger is required',
              (value) => {
                return value?.length > 0;
              }
            )
            .test(
              'atLeastOneLeadPax',
              'At least one lead passenger is required',
              (value, context) => {
                if (
                  context.parent.nextAction === 1 ||
                  context.parent.nextAction === 2
                ) {
                  return value?.some((v) => v.isLeadPax);
                }
                return true;
              }
            )
        })
        .test({
          name: 'noCommonInvoiceIds',
          message: 'Invoice IDs must be unique per ticket',
          test: (_, { parent }) => {
            const mergedArray = parent
              ?.map((e) => (Array.isArray(e?.invoiceIds) ? e?.invoiceIds : []))
              .reduce((accumulator, currentArray) => {
                return accumulator.concat(currentArray);
              }, [])
              .filter((id) => !!id);

            const hasDuplicates =
              new Set(mergedArray).size !== mergedArray.length;

            return !hasDuplicates;
          }
        })
    )
  });

  const { control, handleSubmit, setValue, reset, getValues } = useForm({
    mode: 'all',
    resolver: yupResolver(splitTicketValidationSchema)
  });

  const { isLoading: ticketsDataLoading, data: { data: ticketInfo } = {} } =
    useQuery(
      [`/api/AllTicket/GetPassengerInfoForSplitTicket/${bookingId}`, bookingId],
      {
        cacheTime: 0,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        onSuccess: ({ data }) => {
          data['nextAction'] = 1;
          reset({
            splitTicket: [data]
          });
        }
      }
    );

  const { mutate: splitTicektAddMutate, isLoading: splitTicektAddLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddSplitTicket',
      idempotencyKey: bookingId,
      onSuccess: () => {
        navigate('/all-tickets');
      }
    });

  const handleTicketNumberChange = ({ splitSize = totalTickets }) => {
    const splitTicket = getValues('splitTicket');
    const newSplitTickets = splitTicket.slice(0, splitSize);
    const remainingSplitTickets = splitTicket.slice(splitSize);

    if (remainingSplitTickets.length > 0) {
      const leftoverpax = remainingSplitTickets
        ?.reduce((acc, ticket) => {
          const passengersInfo = ticket?.passengersInfoSplitETicket || [];
          return acc?.concat(passengersInfo);
        }, [])
        ?.map((pax) => ({ ...pax, isLeadPax: false }));

      const updatedPassengers = [
        ...(newSplitTickets[0].passengersInfoSplitETicket || []),
        ...leftoverpax
      ];
      newSplitTickets[0].passengersInfoSplitETicket = updatedPassengers;

      reset({
        splitTicket: newSplitTickets
      });
    }

    setTotalTickets(splitSize);
  };

  const handleFormSubmit = ({ splitTicket = [] }) => {
    const payload = splitTicket.map((ticket, idx) => ({
      bookingId,
      invoiceIds: ticket?.invoiceIds,
      isCurrentTicket: idx === 0,
      supplierPnr: ticket?.supplierPnr,
      airlinePnr: ticket?.airlinePnr,
      nextAction: ticket?.nextAction,
      passengers: ticket?.passengersInfoSplitETicket?.map((passenger) => ({
        bookingPassengerId: passenger?.bookingPassengerId,
        isLeadPax: passenger?.isLeadPax,
        email: passenger?.email,
        phone: passenger?.phone,
        phoneCountryCode: passenger?.phoneCountryCode
      }))
    }));

    // console.log(payload);
    splitTicektAddMutate(payload);
  };

  return (
    <div>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Action Center"
        subMenus={['Invoice Registry', 'Split Ticket']}
        isBack={true}
      />

      <div>
        {ticketsDataLoading ? (
          <CustomLoading />
        ) : (
          <>
            {!ticketInfo?.supplierPnr ? (
              <div
                className="alert alert-warning text-center fs-5"
                role="alert">
                Could not find any ticket for this booking
              </div>
            ) : (
              <>
                <SplitTicketNumberForm
                  totalTickets={totalTickets}
                  handleTicketNumberChange={handleTicketNumberChange}
                  disabled={ticketInfo?.passengersInfoSplitETicket?.length <= 1}
                />

                {ticketInfo?.passengersInfoSplitETicket?.length > 1 && (
                  <form onSubmit={handleSubmit(handleFormSubmit)}>
                    {new Array(totalTickets).fill(null).map((_, idx) => (
                      <SplitTicketFormContainer
                        key={idx + 1}
                        ticketIndex={idx}
                        totalTickets={totalTickets}
                        control={control}
                        setValue={setValue}
                      />
                    ))}

                    <div className="col-lg-3 mx-auto">
                      <button
                        className="btn btn-primary w-100 mx-auto"
                        disabled={
                          totalTickets <= 1 ||
                          ticketInfo?.passengersInfoSplitETicket?.length <= 1
                        }>
                        {splitTicektAddLoading ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SplitTicket;
