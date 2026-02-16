import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { handleNumberInput } from '../../../helpers/utilities';
import useFlightCreate from '../../../hooks/useFlightCreate';
import CustomLoading from '../../SharedLayouts/CustomLoading';
import { notifyError } from '../../SharedLayouts/Toaster';

const AddOnsRefundInvoice = ({
  invoiceData,
  invoiceId,
  isLoading,
  isLoadingUpdate
}) => {
  const { bookingId } = useParams();
  const [grandTotal, setGrandTotal] = useState(0);
  const [isAllChecked, setIsAllChecked] = useState(true);
  const [initialPassengers, setInitialPassengers] = useState([]);

  const navigate = useNavigate();
  const positiveNumberSchema = yup
    .number()
    .nullable()
    .transform((value) => (value === '' || isNaN(value) ? null : value))
    .test('is-positive', 'Value cannot be negative', (value, context) => {
      const { isChecked } = context.parent; // Access the current passenger's isChecked
      return !isChecked || value === null || value === undefined || value >= 0;
    });

  const schema = yup.object({
    remarks: yup.string().trim().required('Remarks is required'),
    usdSellingRate: positiveNumberSchema,
    passengersInfo: yup.array().of(
      yup.object({
        amount: positiveNumberSchema
      })
    )
  });

  const defaultValues = useMemo(() => {
    if (!invoiceData) {
      return {
        remarks: '',
        usdSellingRate: 0,
        passengersInfo: []
      };
    }

    const passengers = invoiceData.passengersInfo ?? [];

    return {
      remarks: invoiceData?.remarks ?? '',
      usdSellingRate: invoiceData?.usdSellingRate || '',
      passengersInfo: passengers.map((p) => ({
        bookingPassengerId: p.bookingPassengerId,
        bookingInvoicePassengerDetailId: p.bookingInvoicePassengerDetailId ?? 0,
        bookingInvoiceAddonId: p.bookingInvoiceAddonId ?? 0,
        isChecked: !!p.isChecked, // force boolean
        amount: p.isChecked ? (p.amount ?? '') : ''
      }))
    };
  }, [invoiceData]);

  useEffect(() => {
    if (!invoiceData?.passengersInfo) {
      setIsAllChecked(false);
      return;
    }

    const allChecked =
      invoiceData.passengersInfo.length > 0 &&
      invoiceData.passengersInfo.every((p) => p.isChecked === true);

    setIsAllChecked(allChecked);

    reset(defaultValues);
  }, [invoiceData]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: defaultValues
  });

  const allFormData = watch();
  const passengersInfo = watch('passengersInfo');

  const recalculateTotals = () => {
    const subTotal = passengersInfo?.reduce((sum, passenger) => {
      const service = parseFloat(passenger.amount) || 0;

      return sum + service;
    }, 0);

    setGrandTotal(subTotal);
  };

  useEffect(() => {
    recalculateTotals();
  }, [passengersInfo, allFormData]);

  useEffect(() => {
    if (invoiceData?.passengersInfo?.length) {
      setInitialPassengers(
        invoiceData.passengersInfo.map((p) => ({
          amount: p.amount > 0 ? String(p.amount) : ''
        }))
      );
    }
  }, [invoiceData]);

  const handleCheckboxChange = (index, checked) => {
    setValue(`passengersInfo.${index}.isChecked`, checked);

    if (!checked) {
      setValue(`passengersInfo.${index}.amount`, '');
    } else {
      const original = initialPassengers[index] || {};
      setValue(`passengersInfo.${index}.amount`, original?.amount ?? '');
    }
  };

  const handleGlobalCheckboxChange = (e) => {
    const checked = e.target.checked;
    setIsAllChecked(checked);

    const updatedInfo = passengersInfo.map((passenger, index) => {
      if (!checked) {
        return {
          ...passenger,
          isChecked: false,
          amount: ''
        };
      }

      const original = initialPassengers[index] || {};

      return {
        ...passenger,
        isChecked: true,
        amount: original.amount ?? ''
      };
    });

    setValue('passengersInfo', updatedInfo, {
      shouldDirty: true,
      shouldTouch: true
    });
  };

  const calculatePassengerTotal = (index) => {
    const watchedPassenger = passengersInfo[index] || {};
    const amount = parseFloat(watchedPassenger.amount) || 0;

    return amount;
  };

  const { mutate: invoiceAddMutate, isLoading: invoiceAddUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddUpdateInvoiceInfoForAddonsRefund',
      onSuccess: () => {
        navigate(-1);
      }
    });

  const onSubmit = (formData) => {
    const isAnyChecked = formData.passengersInfo?.some(
      (passenger) => passenger.isChecked
    );

    if (!isAnyChecked) {
      notifyError('Please select at least one passenger!');
      return;
    }

    if (grandTotal <= 0) {
      notifyError('Grand Total must be greater than 0!');
      return;
    }

    if (formData.usdSellingRate <= 0 && !!invoiceData?.isUsdPayment) {
      return notifyError('USD Rate must be greater than 0');
    }

    const sanitizedPassengers = formData?.passengersInfo?.map((passenger) => ({
      ...passenger,
      bookingPassengerId: parseFloat(passenger.bookingPassengerId),
      bookingInvoicePassengerDetailId:
        parseFloat(passenger.bookingInvoicePassengerDetailId) || 0,
      bookingInvoiceAddonId: parseFloat(passenger.bookingInvoiceAddonId) || 0,
      refundAmount: passenger.amount || 0
    }));

    const filteredPassengers = sanitizedPassengers
      ?.filter((p) => p.isChecked)
      ?.map(({ ...rest }) => rest);

    const payload = {
      bookingId: parseFloat(bookingId),
      invoiceId: invoiceData?.invoiceId,
      convenienceFeeRate: invoiceData?.convenienceFeeRate,
      remarks: formData.remarks,
      usdSellingRate: formData?.usdSellingRate || 0,
      subTotal: grandTotal || 0,
      passengersInfo: filteredPassengers
    };

    invoiceAddMutate(payload);
  };

  const handleReset = () => {
    reset(defaultValues);
  };

  const calculateUsdAmount = (usdSellingRate) => {
    if (!!invoiceData?.isUsdPayment && usdSellingRate > 0) {
      let usd = grandTotal / usdSellingRate;
      return usd?.toFixed(2);
    } else return 0;
  };

  const renderReissueInvoice = () => {
    if (!invoiceId && isLoading) {
      return <CustomLoading />;
    }

    if (invoiceId && isLoadingUpdate) {
      return <CustomLoading />;
    }

    if (!invoiceData.bookingDate || invoiceData?.passengersInfo?.length <= 0) {
      return (
        <div className="alert alert-warning mt-5 text-center" role="alert">
          No Data Found!
        </div>
      );
    }

    invoiceData?.passengersInfo?.sort(
      (a, b) => a?.passengerTypeId - b?.passengerTypeId
    );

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
                  <td>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={isAllChecked}
                        onChange={handleGlobalCheckboxChange}
                      />
                    </div>
                  </td>
                  <td>SL</td>
                  <td className="d-none">bookingPassengerId</td>
                  <td className="d-none">bookingInvoicePassengerDetailId</td>
                  <td>Ticket Number</td>
                  <td>Pax Name</td>
                  <td>Pax Type</td>
                  <td>Add Ons Type</td>
                  <td>Purchase Price</td>
                  <td style={{ width: '160px' }}>Refund Amount</td>
                  <td style={{ minWidth: '70px' }} className="text-end">
                    Total
                  </td>
                </tr>
              </tbody>
              <tbody>
                {invoiceData?.passengersInfo?.map((_, index) => (
                  <tr key={index + 1}>
                    <td>
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          {...register(`passengersInfo.${index}.isChecked`)}
                          onChange={(e) =>
                            handleCheckboxChange(index, e.target.checked)
                          }
                        />
                      </div>
                    </td>
                    <td>{index + 1}</td>
                    <td className="d-none">
                      <input
                        type="text"
                        value={
                          invoiceData?.passengersInfo[index]?.ticketNumber || 0
                        }
                        readOnly
                        {...register(`passengersInfo.${index}.ticketNumber`)}
                      />
                    </td>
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
                    <td className="d-none">
                      <input
                        type="text"
                        value={
                          invoiceData?.passengersInfo[index]
                            ?.bookingInvoiceAddonId || 0
                        }
                        readOnly
                        {...register(
                          `passengersInfo.${index}.bookingInvoiceAddonId`
                        )}
                      />
                    </td>
                    <td>{invoiceData?.passengersInfo[index]?.ticketNumber}</td>
                    <td>{invoiceData?.passengersInfo[index]?.passengerName}</td>
                    <td>
                      {invoiceData?.passengersInfo[index]?.passengerTypeName}
                    </td>
                    <td>
                      {convertToTitleCase(
                        invoiceData?.passengersInfo[index]?.addOnTypeName
                      )}
                    </td>
                    <td>{invoiceData?.passengersInfo[index]?.amount}</td>

                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        disabled={!passengersInfo[index].isChecked}
                        value={passengersInfo[index]?.amount || ''}
                        {...register(`passengersInfo.${index}.amount`, {
                          valueAsNumber: true
                        })}
                      />
                      <div className="text-danger">
                        {errors?.passengersInfo?.[index]?.amount?.message}
                      </div>
                    </td>
                    <td className="text-end">
                      {calculatePassengerTotal(index)?.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td style={{ height: '40px' }}></td>
                </tr>
                <tr>
                  <td colSpan={7}></td>
                  <td className="fw-bold">Grand Total</td>
                  <td className="text-end fw-bold">
                    {grandTotal?.toLocaleString('en-IN')}
                  </td>
                </tr>
                {!!invoiceData?.isUsdPayment && (
                  <>
                    <tr>
                      <td colSpan={7}></td>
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
                      <td colSpan={7}></td>
                      <td className="fw-bold">Amount in USD</td>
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
        <div className="d-flex gap-3 pt-3 align-items-start">
          <h4 className="mb-0">Remarks:</h4>
          <div className="flex-grow-1">
            <textarea
              rows={2}
              className="form-control table-input w-100"
              {...register('remarks')}
            />
            {errors?.remarks?.message && (
              <p className="text-danger mb-0">{errors?.remarks?.message}</p>
            )}
          </div>
        </div>
        <div className="my-4 d-flex justify-content-end">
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
      </form>
    );
  };

  return <Fragment>{renderReissueInvoice()}</Fragment>;
};

export default AddOnsRefundInvoice;
