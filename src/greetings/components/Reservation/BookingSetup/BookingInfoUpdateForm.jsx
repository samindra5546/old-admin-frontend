import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import CustomLoading from '../../../../flight/components/SharedLayouts/CustomLoading';
import {
  validateDate,
  validateEmail
} from '../../../../utilities/validationUtils';
import useGreetingsUpdate from '../../../hooks/useGreetingsUpdate';
import BookingCustomerInfo from './Booking/BookingCustomerInfo';
import BookingInfo from './Booking/BookingInfo';
import PaymentDetails from './Booking/PaymentDetails';
import TravellersInformation from './Booking/TravellersInformation';

const BOOKING_CANCELED_STATUS = 3;

const BookingInfoUpdateForm = ({
  bookingInfo = {},
  bookingInfoLoading = false,
  bookingInfoRefetch = () => {}
}) => {
  const bookingInfoUpdateSchema = yup
    .object({
      customerName: yup.string().required('The field cannot be left blank.'),
      phone: yup.string().required('The field cannot be left blank.'),
      email: validateEmail().required('Email is required'),
      assigneeId: yup
        .number('The field cannot be left blank.')
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.'),
      flightNumber: yup.string().required('The field cannot be left blank.'),
      flightDate: validateDate().required('The field cannot be left blank.'),
      numberOfTravelers: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
        .min(1, 'Cannot be less than 1.')
        .max(999, 'Number of travellers must not more than 3 digits'),
      serviceDescription: yup
        .string()
        .max(2000, 'Service description cannot be more than 2000 characters')
        .notRequired(),
      termsAndConditions: yup
        .string()
        .max(300, 'Terms and constions can not be more than 300 characters')
        .notRequired(),
      remarks: yup
        .string()
        .max(300, 'Terms and constions can not be more than 300 characters')
        .notRequired(),
      airportCode: yup.string().required('The field cannot be left blank.'),
      totalSupplierCost: yup
        .string()
        .required('The field cannot be left blank.')
        .matches(/^\d+$/, 'The total selling price must contain only digits')
        .test(
          'len',
          'Total Selling Price cannot be more than 16 digits',
          (value) => value.length <= 16
        )
        .test(
          'minValue',
          'Cannot be less than total supplier cost',
          function (value) {
            const totalSupplierCost = this.resolve(
              yup.ref('totalSupplierCost')
            );
            return parseFloat(value) >= parseFloat(totalSupplierCost);
          }
        ),
      totalSellingPrice: yup
        .string()
        .required('The field cannot be left blank.')
        .matches(/^\d+$/, 'The total selling price must contain only digits')
        .test(
          'len',
          'Total Selling Price cannot be more than 16 digits',
          (value) => value.length <= 16
        )
        .test(
          'minValue',
          'Cannot be less than total supplier cost',
          function (value) {
            const totalSupplierCost = this.resolve(
              yup.ref('totalSupplierCost')
            );
            return parseFloat(value) >= parseFloat(totalSupplierCost);
          }
        ),
      totalDiscount: yup
        .string()
        .required('The field cannot be left blank.')
        .matches(/^\d+$/, 'The total selling price must contain only digits')
        .test(
          'len',
          'Total Selling Price cannot be more than 16 digits',
          (value) => value.length <= 16
        )
        .test(
          'is-profitable',
          'Discount must be less than profit',
          function (value, { parent, createError }) {
            const profit =
              BigInt(parent?.totalSellingPrice || 0) -
              BigInt(parent?.totalSupplierCost || 0);

            if (BigInt(value || 0) > profit) {
              return createError({
                path: 'totalDiscount',
                message: `Discount must be less than or equal to ${profit?.toString()}`
              });
            } else {
              return true;
            }
          }
        ),
      bookingPassengers: yup
        .array()
        .of(
          yup.object({
            passengerName: yup
              .string()
              .required('The field cannot be left blank.'),
            dateOfBirth: validateDate()
          })
        )
        .min(1, 'Atleast one traveller information is required')
    })
    .required();

  const { control, reset, watch, setValue } = useForm({
    mode: 'all',
    resolver: yupResolver(bookingInfoUpdateSchema),
    defaultValues: {
      bookingPassengers: [{}]
    }
  });

  const airportCode = watch('airportCode');

  useQuery(
    [`/api/AirportMapping/AirportMappingGetByCode?code=${airportCode}`],
    {
      enabled: !bookingInfo?.bookingStatus,
      onSuccess: ({ data }) => {
        setValue('totalSupplierCost', data?.supplierCost);
        setValue('totalSellingPrice', data?.sellingPrice);
      }
    }
  );

  const setFormValues = ({ bookingPassengers = [], ...data }) => {
    window.scrollTo({
      behavior: 'smooth',
      top: 0
    });
    data['bookingPassengers'] = !bookingPassengers?.length
      ? [{ id: 0 }]
      : bookingPassengers;

    reset(data);
  };

  useEffect(() => {
    if (bookingInfo?.id) {
      setFormValues(bookingInfo);
    } else {
      reset();
    }
  }, [bookingInfo?.id]);

  const { mutate: bookingInfoMutation, isLoading: bookingInfoMutationLoading } =
    useGreetingsUpdate({
      endpoint: '/api/Booking/UpdateGreetingBookingData',
      onSuccess: () => bookingInfoRefetch()
    });

  const onFormSubmit = ({ bookingPassengers = [], ...payload }) => {
    payload['bookingPassengers'] = bookingPassengers.map((pax) => ({
      ...pax,
      bookingId: bookingInfo?.id
    }));

    bookingInfoMutation(payload);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Booking Info</h4>
      </div>
      <div className="card-body">
        {bookingInfoLoading ? (
          <CustomLoading />
        ) : (
          <div className="form-validation">
            <form
              className="form-valide"
              onSubmit={control?.handleSubmit(onFormSubmit)}>
              <BookingCustomerInfo
                control={control}
                onFormSubmit={onFormSubmit}
              />
              <hr />
              <BookingInfo control={control} onFormSubmit={onFormSubmit} />
              <hr />
              <PaymentDetails control={control} onFormSubmit={onFormSubmit} />
              <hr />
              <TravellersInformation
                control={control}
                onFormSubmit={onFormSubmit}
              />

              <div className={'form-group my-2 row '}>
                <div className={'col-lg-10 ps-1 ms-auto'}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      bookingInfoMutationLoading ||
                      bookingInfo?.bookingStatus === BOOKING_CANCELED_STATUS
                    }>
                    {bookingInfoMutationLoading ? 'Saving...' : 'Save Booking'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormValues(bookingInfo)}
                    disabled={
                      bookingInfo?.bookingStatus === BOOKING_CANCELED_STATUS
                    }
                    className="btn btn-danger ms-2">
                    Reset
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingInfoUpdateForm;
