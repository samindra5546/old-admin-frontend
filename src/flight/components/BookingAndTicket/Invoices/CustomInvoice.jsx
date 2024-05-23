import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import useFlightCreate from '../../../hooks/useFlightCreate';

const customInvoiceSchema = yup
  .object({
    otherCharge: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(0)
      .max(999999999999999),
    remarks: yup.string()
  })
  .required();

const CustomInvoice = ({
  bookingId,
  setModalShow,
  refetchAllInvoices = console.log
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(customInvoiceSchema)
  });

  // refundinvoice create mutation
  const { mutate: customInvoiceAddMutate, isLoading: refundLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddCustomInvoice',
      idempotencyKey: bookingId,
      onSuccess: () => {
        refetchAllInvoices();
        setModalShow(false);
      }
    });

  const handleFormSubmit = (data) => {
    data['id'] = parseInt(bookingId);
    data['bookingId'] = parseInt(bookingId);

    customInvoiceAddMutate(data);
  };

  return (
    <form
      className="table-responsive my-5"
      onSubmit={handleSubmit(handleFormSubmit)}>
      <table className="table table-information table-borderless">
        <tbody className="title">
          <tr className="text-center">
            <td style={{ width: '10%' }}>Item</td>
            <td></td>
            <td>Description</td>
            <td></td>
            <td></td>
            <td style={{ width: '10%' }}>Item Cost (BDT)</td>
          </tr>
        </tbody>
        <tbody>
          <tr>
            <td>Others Charge</td>
            <td></td>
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

export default CustomInvoice;
