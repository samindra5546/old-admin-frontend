import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { handleNumberInput } from '../../../helpers/utilities';
import useFlightCreate from '../../../hooks/useFlightCreate';
import CustomLoading from '../../SharedLayouts/CustomLoading';
import { notifyError } from '../../SharedLayouts/Toaster';

const PaymentReversalInvoice = ({
  invoiceData,
  invoiceId,
  isLoading,
  isLoadingUpdate
}) => {
  const { bookingId } = useParams();
  const [grandTotal, setGrandTotal] = useState(0);
  const navigate = useNavigate();
  const positiveNumberSchema = yup
    .number()
    .nullable()
    .transform((value) => (value === '' || isNaN(value) ? null : value))
    .test('is-positive', 'Value cannot be negative', (value) => {
      return value === null || value === undefined || value >= 0;
    });

  const schema = yup.object({
    remarks: yup.string().trim().required('Remarks is required'),
    usdSellingRate: positiveNumberSchema,
    passengersInfo: yup.array().of(
      yup.object({
        serviceCharge: positiveNumberSchema
      })
    )
  });

  const defaultValues = useMemo(() => {
    if (!invoiceData)
      return { remarks: '', usdSellingRate: 0, passengersInfo: [] };

    return {
      remarks: invoiceData?.remarks || '',
      usdSellingRate: invoiceData?.usdSellingRate ?? '',
      passengersInfo: invoiceData?.passengersInfo?.map((passenger) => ({
        bookingPassengerId: passenger.bookingPassengerId,
        serviceCharge: passenger?.serviceCharge ?? ''
      }))
    };
  }, [invoiceData]);

  useEffect(() => {
    if (invoiceData) {
      setFormValues({
        remarks: invoiceData?.remarks ?? '',
        usdSellingRate: invoiceData?.usdSellingRate || '',
        passengersInfo: invoiceData?.passengersInfo?.map((passenger) => ({
          bookingInvoicePassengerDetailId:
            passenger.bookingInvoicePassengerDetailId,
          bookingPassengerId: passenger.bookingPassengerId,
          serviceCharge: passenger?.serviceCharge ?? ''
        }))
      });
    }
  }, [invoiceData]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: defaultValues
  });

  const allFormData = watch();
  const passengersInfo = watch('passengersInfo');

  const recalculateTotals = () => {
    const grandTotal = passengersInfo?.reduce((sum, passenger, index) => {
      const customerReceivableAmount =
        parseFloat(
          invoiceData.passengersInfo[index]?.customerReceivableAmount
        ) || 0;
      const serviceCharge = parseFloat(passenger.serviceCharge) || 0;

      return sum + (customerReceivableAmount - serviceCharge);
    }, 0);

    setGrandTotal(grandTotal);
  };

  useEffect(() => {
    recalculateTotals();
  }, [passengersInfo, allFormData]);

  const calculatePassengerTotal = (index) => {
    const watchedPassenger = passengersInfo[index] || {};
    const customerReceivableAmount =
      parseFloat(invoiceData.passengersInfo[index]?.customerReceivableAmount) ||
      0;
    const serviceCharge = parseFloat(watchedPassenger.serviceCharge) || 0;

    return customerReceivableAmount - serviceCharge;
  };

  const { mutate: invoiceAddMutate, isLoading: invoiceAddUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddUpdateInvoiceInfoForPaymentReversal',
      onSuccess: () => {
        navigate(-1);
      }
    });

  const onSubmit = (formData) => {
    if (grandTotal < 0) {
      return notifyError(
        'Payment Reverse Amount must be greater than or equal to 0'
      );
    }

    if (formData.usdSellingRate <= 0 && !!invoiceData?.isUsdPayment) {
      return notifyError('USD Rate must be greater than 0');
    }

    const sanitizedPassengers = formData?.passengersInfo?.map((passenger) => {
      // Find the corresponding data from the API
      const apiPassenger = invoiceData?.passengersInfo?.find(
        (apiData) => apiData.bookingPassengerId === passenger.bookingPassengerId
      );

      return {
        ...passenger,
        bookingPassengerId: parseFloat(passenger.bookingPassengerId),
        bookingInvoicePassengerDetailId:
          parseFloat(passenger.bookingInvoicePassengerDetailId) || 0,
        customerReceivableAmount: apiPassenger?.customerReceivableAmount || 0, // Use value from API
        serviceCharge: passenger.serviceCharge || 0
      };
    });

    const payload = {
      bookingId: parseFloat(bookingId),
      invoiceId: invoiceData?.invoiceId,
      remarks: formData.remarks,
      usdSellingRate: formData?.usdSellingRate || 0,
      passengersInfo: sanitizedPassengers
    };

    const totalValue = formData?.passengersInfo?.reduce((total, passenger) => {
      return total + (parseFloat(passenger.serviceCharge) || 0);
    }, 0);

    if (totalValue <= 0) {
      // Show confirmation alert if totalValue <= 0
      Swal.fire({
        title: 'Are you sure?',
        text: 'Submit this Payment Reverse Invoice with 0 service charge!',
        showCancelButton: true,
        confirmButtonText: 'Confirm'
      }).then((result) => {
        if (result.isConfirmed) {
          invoiceAddMutate(payload);
        }
      });
      return;
    }

    invoiceAddMutate(payload);
  };

  const setFormValues = (data, prefix = '') => {
    Object.keys(data).forEach((key) => {
      const value = data[key];
      const fieldName = prefix ? `${prefix}.${key}` : key;

      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          setFormValues(item, `${fieldName}[${index}]`);
        });
      } else if (typeof value === 'object' && value !== null) {
        setFormValues(value, fieldName);
      } else {
        setValue(fieldName, value);
      }
    });
  };

  const handleReset = () => {
    if (invoiceId) {
      setFormValues(invoiceData);
    } else {
      reset({ ...defaultValues });
    }
  };

  const calculateUsdAmount = (usdSellingRate) => {
    if (!!invoiceData?.isUsdPayment && usdSellingRate > 0) {
      let usd = grandTotal / usdSellingRate;
      // return (Math.ceil(usd * 100) / 100)?.toLocaleString('en-IN');
      return usd?.toFixed(2);
    } else return 0;
  };

  const renderRefundInvoice = () => {
    if (!invoiceId && isLoading) {
      return <CustomLoading />;
    }

    if (invoiceId && isLoadingUpdate) {
      return <CustomLoading />;
    }

    if (!invoiceData.bookingDate) {
      return (
        <div className="alert alert-warning mt-5 text-center" role="alert">
          No Data Found!
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="table-responsive mt-5 mb-2">
          <table className="table table-information table-borderless">
            <thead className="d-none">
              <tr>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <span className="fw-bold">Booking Date: </span>
                  {prettyDateTime(invoiceData.bookingDate)}
                </td>
                <td>
                  <span className="fw-bold">PNR: </span>
                  {invoiceData.pnr ?? 'N/A'}
                </td>
                <td className="text-end">
                  <span className="fw-bold">Airline PNR: </span>
                  {invoiceData.airlinePNR ?? 'N/A'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <div className="table-responsive">
            <table className="table table-information table-borderless">
              <tbody className="title fw-bold">
                <tr>
                  <td>SL</td>
                  <td className="d-none">bookingPassengerId</td>
                  <td className="d-none">bookingInvoicePassengerDetailId</td>
                  <td>Ticket Number</td>
                  <td>Pax Name</td>
                  <td>Pax Type</td>
                  <td className="text-end">Customer Receivable Amount</td>
                  <td style={{ width: '30px' }}></td>
                  <td style={{ width: '200px' }}>Service Charge</td>
                  <td style={{ width: '200px' }} className="text-end">
                    Total
                  </td>
                </tr>
              </tbody>
              <tbody>
                {invoiceData?.passengersInfo?.map((_, index) => (
                  <tr key={index + 1}>
                    <td>{index + 1}</td>
                    <td className="d-none">
                      <input
                        type="text"
                        value={
                          invoiceData?.passengersInfo[index]
                            ?.bookingPassengerId || 0
                        }
                        readOnly
                        {...register(
                          `passengersInfo.${index}.bookingPassengerId`
                        )}
                      />
                    </td>
                    <td className="d-none">
                      <input
                        type="text"
                        value={
                          invoiceData?.passengersInfo[index]
                            ?.bookingInvoicePassengerDetailId || 0
                        }
                        readOnly
                        {...register(
                          `passengersInfo.${index}.bookingInvoicePassengerDetailId`
                        )}
                      />
                    </td>
                    <td>
                      {invoiceData?.passengersInfo[index]?.ticketNumber ??
                        'N/A'}
                    </td>
                    <td>{invoiceData?.passengersInfo[index]?.passengerName}</td>
                    <td>
                      {invoiceData?.passengersInfo[index]?.passengerTypeName}
                    </td>
                    <td className="text-end">
                      {invoiceData.passengersInfo[
                        index
                      ].customerReceivableAmount?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end"></td>

                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        value={passengersInfo[index]?.serviceCharge || ''}
                        {...register(`passengersInfo.${index}.serviceCharge`, {
                          valueAsNumber: true
                        })}
                      />
                      <div className="text-danger">
                        {
                          errors?.passengersInfo?.[index]?.serviceCharge
                            ?.message
                        }
                      </div>
                    </td>
                    <td className="text-end">
                      {calculatePassengerTotal(index)?.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={8} style={{ height: '40px' }}></td>
                </tr>
                <tr>
                  <td colSpan={6}></td>
                  <td className="fw-bold">Refund Amount</td>
                  <td className="text-end fw-bold">
                    {grandTotal?.toLocaleString('en-IN')}
                  </td>
                </tr>
                {!!invoiceData?.isUsdPayment && (
                  <>
                    <tr>
                      <td colSpan={6}></td>
                      <td className="fw-bold">USD Rate</td>
                      <td className="text-end fw-bold">
                        <input
                          type="text"
                          onKeyDown={handleNumberInput}
                          className="form-control table-input text-end fw-bold"
                          {...register('usdSellingRate', {
                            valueAsNumber: true
                          })}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={6}></td>
                      <td className="fw-bold">Refund Amount in USD</td>
                      <td className="text-end fw-bold">
                        {calculateUsdAmount(allFormData.usdSellingRate)}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="d-flex gap-3">
          <h4>Remarks: </h4>
          <div className="w-100">
            <textarea
              rows={2}
              type="text"
              className="form-control table-input w-full"
              {...register('remarks')}
            />
            {errors?.remarks?.message && (
              <div className="text-danger mt-2">{errors?.remarks?.message}</div>
            )}
          </div>
        </div>
        <div className="my-3 d-flex justify-content-end">
          <button
            className="btn btn-primary me-2"
            type="submit"
            disabled={invoiceAddUpdateLoading}>
            {invoiceId ? 'Update' : 'Save'}
          </button>
          <button
            className="btn btn-danger"
            type="button"
            onClick={() => handleReset()}>
            Reset
          </button>
        </div>
        <p className="text-danger">
          * Refund Amount = Customer Receivable Amount - Service Charge
        </p>
      </form>
    );
  };

  return <Fragment>{renderRefundInvoice()}</Fragment>;
};

export default PaymentReversalInvoice;
