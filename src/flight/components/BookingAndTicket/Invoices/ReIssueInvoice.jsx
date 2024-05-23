import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import useFlightCreate from '../../../hooks/useFlightCreate';
import CustomLoading from '../../SharedLayouts/CustomLoading';
import { notifyError } from '../../SharedLayouts/Toaster';

const reissueInvoiceSchema = yup
  .object({
    adjustmentPrice: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(1)
      .max(999999999999999),
    airlineCharge: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(0)
      .max(999999999999999),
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

const ReIssueInvoice = ({ setModalShow, refetchAllInvoices = console.log }) => {
  const { bookingId } = useParams();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(reissueInvoiceSchema)
  });

  const {
    data: {
      data: {
        basePurchasePrice = 0,
        taxPurchasePrice = 0,
        websitePrice = 0,
        reissuePenalty = 0,
        reissueServiceCharge = 0,
        supplierPrice = 0,
        bookingCode = ''
      } = {}
    } = {},
    isLoading: isLoadingReIssueInvoice
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForReissue/${bookingId}`], {
    onSuccess: ({ data }) => {
      setValue('airlineCharge', data?.reissuePenalty);
      setValue('serviceCharge', data?.reissueServiceCharge);
    },
    onError: (err) => {
      notifyError(err?.response?.reIssueInvoice?.message);
    }
  });

  const grandTotal =
    parseInt(watch('airlineCharge') || 0) +
    parseInt(watch('serviceCharge') || 0) +
    parseInt(watch('adjustmentPrice') || 0) +
    parseInt(watch('otherCharge') || 0);

  // refundinvoice create mutation
  const { mutate: reIssueInvoiceAddMutate, isLoading: reissueLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddReissueInvoice',
      idempotencyKey: bookingId,
      onSuccess: () => {
        refetchAllInvoices();
        setModalShow(false);
      }
    });

  const handleFormSubmit = (data) => {
    data['id'] = parseInt(bookingId);
    data['bookingId'] = parseInt(bookingId);
    reIssueInvoiceAddMutate(data);
  };

  return isLoadingReIssueInvoice ? (
    <CustomLoading fullscreen={false} />
  ) : (
    <form
      className="table-responsive my-5"
      onSubmit={handleSubmit(handleFormSubmit)}>
      <table className="table table-information table-borderless">
        <tbody className="title">
          <tr className="text-center">
            <td>Item</td>
            <td>Description</td>
            <td>Base Fare (BDT)</td>
            <td>Tax (BDT)</td>
            <td>Supplier Price (BDT)</td>
            <td>Website Price (BDT)</td>
            <td>Item Cost (BDT)</td>
          </tr>
        </tbody>
        <tbody>
          <tr>
            <td>Previous Ticket Price</td>
            <td className="text-center">
              Booking ID <br /> {bookingCode}
            </td>
            <td className="text-center">
              {basePurchasePrice?.toLocaleString('en-IN') ?? 0}
            </td>
            <td className="text-center">
              {taxPurchasePrice?.toLocaleString('en-IN') ?? 0}
            </td>
            <td className="text-center">
              {supplierPrice?.toLocaleString('en-IN') ?? 0}
            </td>
            <td className="text-center">
              {websitePrice?.toLocaleString('en-IN') ?? 0}
            </td>
            <td></td>
          </tr>

          <tr>
            <td>Price Adjustment For Re-issue</td>
            <td colSpan={5}></td>
            <td colSpan={1} className="text-center">
              <Controller
                control={control}
                name="adjustmentPrice"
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
            <td>Re-issue Penalty</td>
            <td colSpan={5}></td>
            <td className="text-center">
              <Controller
                control={control}
                name="airlineCharge"
                defaultValue={reissuePenalty ?? 0}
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
            <td colSpan={5}></td>
            <td colSpan={1} className="text-center">
              <Controller
                control={control}
                name="serviceCharge"
                defaultValue={reissueServiceCharge ?? 0}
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
            <td colSpan={4}>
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
            <td colSpan={1}>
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
            <td colSpan={4}></td>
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
              <span
                key={key}
                className="d-block text-danger text-capitalize fs-6">
                * {errors[key].message}
              </span>
            ))}
        </div>
        <button className="btn btn-primary" type="submit">
          {reissueLoading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default ReIssueInvoice;
