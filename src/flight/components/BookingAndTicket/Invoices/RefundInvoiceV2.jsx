import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { handleNumberInput } from '../../../helpers/utilities';
import useFlightCreate from '../../../hooks/useFlightCreate';
import CustomLoading from '../../SharedLayouts/CustomLoading';
import { notifyError } from '../../SharedLayouts/Toaster';

const RefundInvoiceV2 = ({
  invoiceData,
  invoiceId,
  isLoading,
  isLoadingUpdate
}) => {
  const { bookingId } = useParams();
  const [convenienceFee, setConvenienceFee] = useState(0);
  const [subTotal, setSubTotal] = useState(0);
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
    remarks: yup.string().optional(),
    usdSellingRate: positiveNumberSchema,
    quotationExpireTime: yup
      .string()
      .trim()
      .required('Quotation Expire Time is required'),
    passengersInfo: yup.array().of(
      yup.object({
        refundPenalty: positiveNumberSchema,
        serviceCharge: positiveNumberSchema
      })
    )
  });

  const defaultValues = useMemo(() => {
    if (!invoiceData) {
      return {
        remarks: '',
        usdSellingRate: 0,
        quotationExpireTime: null,
        passengersInfo: []
      };
    }

    const passengers = invoiceData.passengersInfo ?? [];

    return {
      remarks: invoiceData?.remarks ?? '',
      usdSellingRate: invoiceData?.usdSellingRate ?? '',
      quotationExpireTime: invoiceData?.quotationExpireTime,
      passengersInfo: passengers.map((p) => ({
        bookingPassengerId: p.bookingPassengerId,
        bookingInvoicePassengerDetailId: p.bookingInvoicePassengerDetailId ?? 0,
        isChecked: !!p.isChecked,
        refundPenalty: p.isChecked ? (p.refundPenalty ?? '') : '',
        serviceCharge: p.isChecked ? (p.serviceCharge ?? '') : ''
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
  }, [invoiceData]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues
  });

  useEffect(() => {
    if (invoiceData?.quotationExpireTime) {
      const dateValue = new Date(invoiceData.quotationExpireTime);
      if (!isNaN(dateValue.getTime())) {
        setValue('quotationExpireTime', dateValue, { shouldDirty: false });
      }
    }
  }, [invoiceData, setValue]);

  const allFormData = watch();
  const passengersInfo = watch('passengersInfo');

  useEffect(() => {
    const current = passengersInfo ?? [];
    if (current.length === 0) {
      setIsAllChecked(false);
      return;
    }
    const allChecked = current.every((p) => p.isChecked === true);
    setIsAllChecked(allChecked);
  }, [passengersInfo]);

  useEffect(() => {
    if (invoiceData?.passengersInfo?.length) {
      setInitialPassengers(
        invoiceData.passengersInfo.map((p) => ({
          refundPenalty: p.refundPenalty > 0 ? String(p.refundPenalty) : '',
          serviceCharge: p.serviceCharge > 0 ? String(p.serviceCharge) : ''
        }))
      );
    }
  }, [invoiceData]);

  const recalculateTotals = () => {
    if (!invoiceData?.convenienceFeeRate) return;

    let subTotalSum = 0;

    passengersInfo?.forEach((passenger, index) => {
      if (!passenger.isChecked) return;

      const apiP = invoiceData.passengersInfo?.[index] || {};

      const base = parseFloat(apiP.basePurchasePrice) || 0;
      const tax = parseFloat(apiP.taxPurchasePrice) || 0;
      const markup = parseFloat(apiP.markup) || 0;
      const discount = parseFloat(apiP.discount) || 0;
      const refundPenalty = parseFloat(passenger.refundPenalty) || 0;
      const serviceCharge = parseFloat(passenger.serviceCharge) || 0;

      subTotalSum +=
        base + tax + markup - discount - refundPenalty - serviceCharge;
    });

    const convFee = Math.ceil(
      (subTotalSum * invoiceData.convenienceFeeRate) / 100
    );
    const gTotal = subTotalSum - convFee;

    setSubTotal(subTotalSum);
    setConvenienceFee(convFee);
    setGrandTotal(gTotal);
  };

  useEffect(() => {
    recalculateTotals();
  }, [passengersInfo, allFormData, invoiceData]);

  const calculatePassengerTotal = (index) => {
    if (!passengersInfo[index]?.isChecked) return 0;

    const apiP = invoiceData?.passengersInfo?.[index] || {};
    const passenger = passengersInfo[index] || {};

    const base = parseFloat(apiP.basePurchasePrice) || 0;
    const tax = parseFloat(apiP.taxPurchasePrice) || 0;
    const markup = parseFloat(apiP.markup) || 0;
    const discount = parseFloat(apiP.discount) || 0;
    const penalty = parseFloat(passenger.refundPenalty) || 0;
    const service = parseFloat(passenger.serviceCharge) || 0;

    return base + tax + markup - discount - penalty - service;
  };

  const handleCheckboxChange = (index, checked) => {
    setValue(`passengersInfo.${index}.isChecked`, checked);

    if (!checked) {
      setValue(`passengersInfo.${index}.refundPenalty`, '');
      setValue(`passengersInfo.${index}.serviceCharge`, '');
    } else {
      const original = initialPassengers[index] || {};
      setValue(
        `passengersInfo.${index}.refundPenalty`,
        original.refundPenalty ?? ''
      );
      setValue(
        `passengersInfo.${index}.serviceCharge`,
        original.serviceCharge ?? ''
      );
    }
  };

  const handleGlobalCheckboxChange = (e) => {
    const checked = e.target.checked;
    setIsAllChecked(checked);

    const updated = passengersInfo.map((passenger, idx) => {
      if (!checked) {
        return {
          ...passenger,
          isChecked: false,
          refundPenalty: '',
          serviceCharge: ''
        };
      }

      const orig = initialPassengers[idx] || {};
      return {
        ...passenger,
        isChecked: true,
        refundPenalty: orig.refundPenalty ?? '',
        serviceCharge: orig.serviceCharge ?? ''
      };
    });

    setValue('passengersInfo', updated, {
      shouldDirty: true,
      shouldTouch: true
    });
  };

  const { mutate: invoiceAddMutate, isLoading: invoiceAddUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddUpdateRefundInvoiceByPassenger',
      onSuccess: () => navigate(-1)
    });

  const onSubmit = (formData) => {
    const anyChecked = formData.passengersInfo?.some((p) => p.isChecked);
    if (!anyChecked) {
      notifyError('Please select at least one passenger!');
      return;
    }

    if (grandTotal < 0) {
      notifyError('Refund Amount must be greater than or equal to 0');
      return;
    }

    if (formData.usdSellingRate <= 0 && !!invoiceData?.isUsdPayment) {
      notifyError('USD Rate must be greater than 0');
      return;
    }

    const sanitizedPassengers = formData.passengersInfo.map((passenger) => {
      return {
        ...passenger,
        bookingPassengerId: parseFloat(passenger.bookingPassengerId),
        bookingInvoicePassengerDetailId:
          parseFloat(passenger.bookingInvoicePassengerDetailId) || 0,
        refundPenalty: passenger.refundPenalty || 0,
        serviceCharge: passenger.serviceCharge || 0,
        basePurchasePrice: passenger.basePurchasePrice || 0,
        taxPurchasePrice: passenger.taxPurchasePrice || 0,
        discount: passenger.discount || 0,
        markup: passenger.markup || 0
      };
    });

    const filteredPassengers = sanitizedPassengers
      ?.filter((p) => p.isChecked)
      ?.map(({ ...rest }) => rest);

    const payload = {
      bookingId: parseFloat(bookingId),
      invoiceId: invoiceData?.invoiceId,
      convenienceFeeRate: invoiceData?.convenienceFeeRate,
      remarks: formData.remarks,
      usdSellingRate: formData?.usdSellingRate || 0,
      passengersInfo: filteredPassengers,
      quotationExpireTime: formData.quotationExpireTime
    };

    const totalPenaltyAndService = formData.passengersInfo.reduce((sum, p) => {
      return (
        sum +
        (parseFloat(p.refundPenalty) || 0) +
        (parseFloat(p.serviceCharge) || 0)
      );
    }, 0);

    if (totalPenaltyAndService <= 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'Submit this Refund Invoice with 0 penalty and 0 service charge?',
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

  const handleReset = () => {
    reset(defaultValues);
  };

  const calculateUsdAmount = (usdSellingRate) => {
    if (!invoiceData?.isUsdPayment || usdSellingRate <= 0) return 0;
    return (grandTotal / usdSellingRate).toFixed(2);
  };

  const renderRefundInvoice = () => {
    if ((!invoiceId && isLoading) || (invoiceId && isLoadingUpdate))
      return <CustomLoading />;

    if (!invoiceData?.bookingDate) {
      return (
        <div className="alert alert-warning mt-5 text-center">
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
                <td className="text-end">
                  <div className="d-flex gap-2 align-items-center justify-content-end">
                    <span className="fw-bold">Quotation Expire Time: </span>
                    <div>
                      <DatePickerController
                        control={control}
                        name="quotationExpireTime"
                        isClearable={false}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Main table */}
        <div className="table-responsive">
          <table className="table table-information table-borderless">
            <tbody className="title fw-bold">
              <tr>
                <td>
                  <div className="form-check">
                    <input
                      type="checkbox"
                      checked={isAllChecked}
                      onChange={handleGlobalCheckboxChange}
                      className="form-check-input"
                    />
                  </div>
                </td>
                <td>SL</td>
                <td className="d-none">bookingPassengerId</td>
                <td className="d-none">bookingInvoicePassengerDetailId</td>
                <td>Ticket Number</td>
                <td>Pax Name</td>
                <td>Pax Type</td>
                <td className="text-end">Base Fare</td>
                <td className="text-end">Tax</td>
                <td className="text-end">Markup</td>
                <td className="text-end">Discount</td>
                <td style={{ width: '160px' }}>Refund Penalty</td>
                <td style={{ width: '160px' }}>Service Charge</td>
                <td style={{ minWidth: '75px' }} className="text-end">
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
                  {/* hidden fields */}
                  <td className="d-none">
                    <input
                      type="text"
                      readOnly
                      {...register(
                        `passengersInfo.${index}.bookingPassengerId`
                      )}
                      value={
                        invoiceData?.passengersInfo[index]
                          ?.bookingPassengerId || 0
                      }
                    />
                  </td>
                  <td className="d-none">
                    <input
                      type="text"
                      readOnly
                      {...register(
                        `passengersInfo.${index}.bookingInvoicePassengerDetailId`
                      )}
                      value={
                        invoiceData?.passengersInfo[index]
                          ?.bookingInvoicePassengerDetailId || 0
                      }
                    />
                  </td>
                  <td>{invoiceData?.passengersInfo[index]?.ticketNumber}</td>
                  <td>{invoiceData?.passengersInfo[index]?.passengerName}</td>
                  <td>
                    {invoiceData?.passengersInfo[index]?.passengerTypeName}
                  </td>
                  <td className="text-end">
                    {invoiceData.passengersInfo[
                      index
                    ]?.basePurchasePrice?.toLocaleString('en-IN') ?? 0}
                  </td>
                  <td className="text-end">
                    {invoiceData.passengersInfo[
                      index
                    ]?.taxPurchasePrice?.toLocaleString('en-IN') ?? 0}
                  </td>
                  <td className="text-end">
                    {invoiceData.passengersInfo[index]?.markup?.toLocaleString(
                      'en-IN'
                    ) ?? 0}
                  </td>
                  <td className="text-end">
                    {invoiceData.passengersInfo[
                      index
                    ]?.discount?.toLocaleString('en-IN') ?? 0}
                  </td>

                  <td>
                    <input
                      type="text"
                      onKeyDown={handleNumberInput}
                      className="form-control table-input"
                      disabled={!passengersInfo[index]?.isChecked}
                      {...register(`passengersInfo.${index}.refundPenalty`, {
                        valueAsNumber: true
                      })}
                    />
                    {errors?.passengersInfo?.[index]?.refundPenalty && (
                      <div className="text-danger">
                        {errors.passengersInfo[index].refundPenalty.message}
                      </div>
                    )}
                  </td>

                  <td>
                    <input
                      type="text"
                      onKeyDown={handleNumberInput}
                      className="form-control table-input"
                      disabled={!passengersInfo[index]?.isChecked}
                      {...register(`passengersInfo.${index}.serviceCharge`, {
                        valueAsNumber: true
                      })}
                    />
                    {errors?.passengersInfo?.[index]?.serviceCharge && (
                      <div className="text-danger">
                        {errors.passengersInfo[index].serviceCharge.message}
                      </div>
                    )}
                  </td>

                  <td className="text-end">
                    {calculatePassengerTotal(index)?.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}

              {/* Totals */}
              <tr>
                <td colSpan={11} style={{ height: '40px' }}></td>
              </tr>
              <tr>
                <td colSpan={10}></td>
                <td className="fw-bold">Sub Total</td>
                <td className="text-end fw-bold">
                  {subTotal?.toLocaleString('en-IN')}
                </td>
              </tr>
              <tr>
                <td colSpan={10}></td>
                <td className="fw-bold">{`Convenience Fee(${invoiceData.convenienceFeeRate}%)(-)`}</td>
                <td className="text-end fw-bold">
                  {convenienceFee?.toLocaleString('en-IN')}
                </td>
              </tr>
              <tr>
                <td colSpan={10}></td>
                <td className="fw-bold">Refund Amount</td>
                <td className="text-end fw-bold">
                  {grandTotal?.toLocaleString('en-IN')}
                </td>
              </tr>

              {!!invoiceData?.isUsdPayment && (
                <>
                  <tr>
                    <td colSpan={9}></td>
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
                    <td colSpan={9}></td>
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

        {/* Remarks */}
        <div className="d-flex gap-3 pt-3">
          <h4>Remarks: </h4>
          <textarea
            rows={2}
            className="form-control table-input"
            {...register('remarks')}
          />
        </div>

        {/* Buttons */}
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

        <p className="text-red mt-4">
          Total = Base Fare + Tax + Markup - Discount - Refund Penalty - Service
          Charge <br />
          Refund Amount = Sub Total - Convenience Fee
        </p>
      </form>
    );
  };

  return <Fragment>{renderRefundInvoice()}</Fragment>;
};

export default RefundInvoiceV2;
