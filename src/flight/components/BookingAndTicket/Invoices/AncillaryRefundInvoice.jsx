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

const AncillaryRefundInvoice = ({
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
  const isEditMode = !!invoiceId;
  const amountField = isEditMode ? 'refundAmount' : 'amount';

  const positiveNumberSchema = yup
    .number()
    .nullable()
    .transform((value) => (value === '' || isNaN(value) ? null : value))
    .test('is-positive', 'Value cannot be negative', function (value) {
      const { isChecked } = this.parent;
      return !isChecked || value == null || value >= 0;
    });

  const schema = yup.object({
    remarks: yup.string().trim().required('Remarks is required'),
    usdSellingRate: positiveNumberSchema,
    passengerList: yup.array().of(
      yup.object({
        isChecked: yup.boolean(),
        [amountField]: positiveNumberSchema
      })
    )
  });

  const defaultValues = useMemo(() => {
    if (!invoiceData) {
      return {
        remarks: '',
        usdSellingRate: 0,
        passengerList: []
      };
    }

    const passengers = invoiceData.passengerList ?? [];

    return {
      remarks: invoiceData?.remarks ?? '',
      usdSellingRate: invoiceData?.usdSellingRate || '',
      passengerList: passengers.map((p) => ({
        bookingPassengerId: p.bookingPassengerId,
        bookingInvoicePassengerDetailId: p.bookingInvoicePassengerDetailId ?? 0,
        bookingAncillaryProductId: p.bookingAncillaryProductId ?? 0,
        isChecked: !!p.isChecked,
        [amountField]: p?.isChecked ? (p[amountField] ?? '') : ''
      }))
    };
  }, [invoiceData, amountField]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues
  });

  const allFormData = watch();
  const passengerList = watch('passengerList');

  const recalculateTotals = () => {
    const subTotal = passengerList?.reduce((sum, passenger) => {
      const service = parseFloat(passenger?.[amountField]) || 0;
      return sum + service;
    }, 0);

    setGrandTotal(subTotal);
  };

  useEffect(() => {
    recalculateTotals();
  }, [passengerList, allFormData]);

  useEffect(() => {
    if (invoiceData?.passengerList?.length) {
      setInitialPassengers(
        invoiceData.passengerList.map((p) => ({
          [amountField]: p[amountField] > 0 ? String(p[amountField]) : ''
        }))
      );
    }
  }, [invoiceData, amountField]);

  useEffect(() => {
    const allChecked =
      invoiceData?.passengerList?.length > 0 &&
      invoiceData?.passengerList.every((p) => p?.isChecked === true);

    setIsAllChecked(allChecked);
    reset(defaultValues);
  }, [invoiceData, defaultValues, reset]);

  const handleCheckboxChange = (index, checked) => {
    setValue(`passengerList.${index}.isChecked`, checked);

    if (!checked) {
      setValue(`passengerList.${index}.${amountField}`, '');
    } else {
      const original = initialPassengers[index] || {};
      setValue(
        `passengerList.${index}.${amountField}`,
        original?.[amountField] ?? ''
      );
    }
  };

  const handleGlobalCheckboxChange = (e) => {
    const checked = e.target.checked;
    setIsAllChecked(checked);

    const updatedInfo = passengerList.map((passenger, index) => {
      if (!checked) {
        return {
          ...passenger,
          isChecked: false,
          [amountField]: ''
        };
      }

      const original = initialPassengers[index] || {};
      return {
        ...passenger,
        isChecked: true,
        [amountField]: original[amountField] ?? ''
      };
    });

    setValue('passengerList', updatedInfo, {
      shouldDirty: true,
      shouldTouch: true
    });
  };

  const calculatePassengerTotal = (index) => {
    const watchedPassenger = passengerList[index] || {};
    return parseFloat(watchedPassenger[amountField]) || 0;
  };

  const { mutate: invoiceAddMutate, isLoading: invoiceAddUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddUpdateInvoiceInfoForAncillaryLoungeRefund',
      onSuccess: () => {
        navigate(-1);
      }
    });

  const onSubmit = (formData) => {
    const isAnyChecked = formData.passengerList?.some((p) => p.isChecked);

    if (!isAnyChecked) {
      notifyError('Please select at least one passenger!');
      return;
    }

    if (grandTotal <= 0) {
      notifyError('Grand Total must be greater than 0!');
      return;
    }

    if (formData.usdSellingRate <= 0 && !!invoiceData?.isUsdPayment) {
      notifyError('USD Rate must be greater than 0');
      return;
    }

    const sanitizedPassengers = formData.passengerList.map((passenger) => ({
      ...passenger,
      bookingPassengerId: parseFloat(passenger.bookingPassengerId),
      bookingInvoicePassengerDetailId:
        parseFloat(passenger.bookingInvoicePassengerDetailId) || 0,
      bookingAncillaryProductId:
        parseFloat(passenger.bookingAncillaryProductId) || 0,
      refundAmount: passenger[amountField] || 0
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
      const usd = grandTotal / usdSellingRate;
      return usd?.toFixed(2);
    }
    return 0;
  };

  const renderReissueInvoice = () => {
    if (!invoiceId && isLoading) return <CustomLoading />;
    if (invoiceId && isLoadingUpdate) return <CustomLoading />;

    if (
      (!invoiceData.bookingDate || invoiceData?.passengerList?.length <= 0) &&
      !isLoading &&
      !isLoadingUpdate
    ) {
      return (
        <div className="alert alert-warning mt-5 text-center" role="alert">
          No Data Found!
        </div>
      );
    }

    invoiceData?.passengerList?.sort(
      (a, b) => a?.passengerTypeId - b?.passengerTypeId
    );

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="table-responsive mt-5 mb-2">
          <table className="table table-information table-borderless">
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
              {invoiceData?.passengerList?.map((_, index) => (
                <tr key={index + 1}>
                  <td>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        {...register(`passengerList.${index}.isChecked`)}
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
                      {...register(
                        `passengerList.${index}.bookingPassengerId`
                      )}
                      readOnly
                      value={
                        invoiceData?.passengerList[index]
                          ?.bookingPassengerId || 0
                      }
                    />
                  </td>
                  <td className="d-none">
                    <input
                      type="text"
                      {...register(
                        `passengerList.${index}.bookingInvoicePassengerDetailId`
                      )}
                      readOnly
                      value={
                        invoiceData?.passengerList[index]
                          ?.bookingInvoicePassengerDetailId || 0
                      }
                    />
                  </td>
                  <td className="d-none">
                    <input
                      type="text"
                      {...register(
                        `passengerList.${index}.bookingAncillaryProductId`
                      )}
                      readOnly
                      value={
                        invoiceData?.passengerList[index]
                          ?.bookingAncillaryProductId || 0
                      }
                    />
                  </td>
                  <td>{invoiceData?.passengerList[index]?.ticketNumber}</td>
                  <td>{invoiceData?.passengerList[index]?.passengerName}</td>
                  <td>
                    {invoiceData?.passengerList[index]?.passengerTypeName}
                  </td>
                  <td>
                    {convertToTitleCase(
                      invoiceData?.passengerList[index]?.ancillaryName
                    )}
                  </td>
                  <td>{invoiceData?.passengerList[index]?.amount}</td>

                  <td>
                    <input
                      type="text"
                      onKeyDown={handleNumberInput}
                      className="form-control table-input"
                      disabled={!passengerList[index]?.isChecked}
                      {...register(`passengerList.${index}.${amountField}`, {
                        valueAsNumber: true
                      })}
                    />
                    <div className="text-danger">
                      {errors?.passengerList?.[index]?.[amountField]?.message}
                    </div>
                  </td>
                  <td className="text-end">
                    {calculatePassengerTotal(index).toLocaleString('en-IN')}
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
                        {...register('usdSellingRate', { valueAsNumber: true })}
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
            onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>
    );
  };

  return <Fragment>{renderReissueInvoice()}</Fragment>;
};

export default AncillaryRefundInvoice;
