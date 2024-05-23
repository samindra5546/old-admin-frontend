import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import useFlightCreate from '../../../hooks/useFlightCreate';
import CustomLoading from '../../SharedLayouts/CustomLoading';
import { notifyError } from '../../SharedLayouts/Toaster';

const RefundInvoice = ({ setModalShow, refetchAllInvoices = console.log }) => {
  const { bookingId } = useParams();

  const {
    data: {
      data: {
        totalCustomerReceivable = 0,
        bookingCode = '',
        refundPenalty = 0,
        refundServiceCharge = 0
      } = {}
    } = {},
    isLoading: isLoadingRefundInvoice
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForCancel/${bookingId}`], {
    enabled: !!bookingId,
    onSuccess: ({ data }) => {
      setValue('airlineCharge', data?.refundPenalty);
      setValue('serviceCharge', data?.refundServiceCharge);
    },
    onError: (err) => {
      notifyError(err?.response?.data?.message);
    }
  });

  const refundInvoiceSchema = yup
    .object({
      airlineCharge: yup
        .number()
        .transform((p, o) => (o === '' ? 0 : p))
        .min(0)
        .max(999999999999999)
        .test(
          'maximumPenalty',
          'Totol refund amount cannot be negetive',
          (value, context) => {
            if (
              value +
                context.parent?.serviceCharge +
                context.parent?.otherCharge >
              totalCustomerReceivable
            ) {
              return false;
            }
            return true;
          }
        ),
      serviceCharge: yup
        .number()
        .transform((p, o) => (o === '' ? 0 : p))
        .min(0)
        .max(999999999999999),
      otherCharge: yup
        .number()
        .transform((p, o) => (o === '' ? 0 : p))
        .min(0)
        .max(999999999999999),
      remarks: yup.string()
    })
    .required();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    setValue
  } = useForm({
    mode: 'all',
    resolver: yupResolver(refundInvoiceSchema)
  });

  const grandTotal =
    totalCustomerReceivable -
    parseInt(watch('airlineCharge') || 0) -
    parseInt(watch('serviceCharge') || 0) -
    parseInt(watch('otherCharge') || 0);

  // refundinvoice create mutation
  const { mutate: refundInvoiceAddMutate, isLoading: refundLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddCancelledInvoice',
      idempotencyKey: bookingId,
      onSuccess: () => {
        refetchAllInvoices();
        setModalShow(false);
      }
    });

  const handleFormSubmit = (data) => {
    data['bookingId'] = parseInt(bookingId);

    refundInvoiceAddMutate(data);
  };

  return isLoadingRefundInvoice ? (
    <CustomLoading fullscreen={false} />
  ) : (
    <form
      className="table-responsive my-5"
      onSubmit={handleSubmit(handleFormSubmit)}>
      <table className="table table-information table-borderless">
        <tbody className="title">
          <tr className="text-center">
            <td style={{ width: '10%' }}>Item</td>
            <td>Description</td>
            <td className="w-10"></td>
            <td style={{ width: '10%' }}>Item Cost (BDT)</td>
          </tr>
        </tbody>
        <tbody>
          <tr>
            <td>Original Ticket Price</td>
            <td className="text-center">
              Booking ID <br /> {bookingCode}
            </td>
            <td></td>
            <td className="text-center">
              {totalCustomerReceivable?.toLocaleString('en-IN') ?? 0}
            </td>
          </tr>
          <tr>
            <td>Refund Penalty</td>
            <td colSpan={2}></td>
            <td>
              <Controller
                control={control}
                name="airlineCharge"
                defaultValue={refundPenalty ?? 0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? 'border-danger' : ''
                      }`}
                      type="number"
                      value={field.value}
                      onChange={(e) =>
                        field.onChange(e.target.value.slice(0, 15))
                      }
                    />
                  );
                }}
              />
            </td>
          </tr>
          <tr>
            <td>Service Charge</td>
            <td></td>
            <td></td>
            <td>
              <Controller
                control={control}
                name="serviceCharge"
                defaultValue={refundServiceCharge ?? 0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? 'border-danger' : ''
                      }`}
                      type="number"
                      value={field.value}
                      onChange={(e) =>
                        field.onChange(e.target.value.slice(0, 15))
                      }
                    />
                  );
                }}
              />
            </td>
          </tr>
          <tr>
            <td>Others Charge</td>
            <td>
              <Controller
                control={control}
                name="remarks"
                defaultValue={''}
                render={({ field }) => {
                  return (
                    <input
                      className="form-control rounded-0 table-input"
                      type="text"
                      placeholder="Provide charge information"
                      {...field}
                    />
                  );
                }}
              />
            </td>
            <td></td>
            <td>
              <Controller
                control={control}
                name="otherCharge"
                defaultValue={0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? 'border-danger' : ''
                      }`}
                      type="number"
                      value={field.value}
                      onChange={(e) =>
                        field.onChange(e.target.value.slice(0, 15))
                      }
                    />
                  );
                }}
              />
            </td>
          </tr>
          <tr>
            <td></td>
            <td className="text-end fw-bolder">Grand Total:</td>
            <td colSpan={2}>
              <p className="text-end fs-5 me-4">
                {grandTotal?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>
        </tbody>
      </table>
      <div className="d-flex justify-content-between me-4">
        <div className="fs-13">
          {!!errors &&
            Object.keys(errors).map((key) => (
              <span key={key} className="d-block text-danger text-capitalize">
                * {errors[key].message}
              </span>
            ))}
        </div>
        <button className="btn btn-primary" type="submit">
          {refundLoading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default RefundInvoice;
