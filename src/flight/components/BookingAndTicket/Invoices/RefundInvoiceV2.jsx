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
    .test('is-positive', 'Value cannot be negative', (value) => {
      return value === null || value === undefined || value >= 0;
    });

  const schema = yup.object({
    remarks: yup.string().optional(),
    usdSellingRate: positiveNumberSchema,
    passengersInfo: yup.array().of(
      yup.object({
        refundPenalty: positiveNumberSchema,
        serviceCharge: positiveNumberSchema
      })
    )
  });

  const defaultValues = useMemo(() => {
    if (!invoiceData)
      return {
        remarks: '',
        usdSellingRate: 0,
        passengersInfo: [],
        quotationExpireTime: null
      };

    const passengers = invoiceData?.passengersInfo ?? [];
    const allAreChecked =
      passengers.length > 0 && passengers.every((p) => p.isChecked === true);

    setIsAllChecked(allAreChecked);
    return {
      remarks: invoiceData?.remarks || '',
      usdSellingRate: invoiceData?.usdSellingRate ?? '',
      quotationExpireTime: invoiceData?.quotationExpireTime,
      passengersInfo: invoiceData?.passengersInfo?.map((passenger) => ({
        bookingPassengerId: passenger.bookingPassengerId,
        isChecked: passenger?.isChecked ?? false,
        refundPenalty: passenger?.refundPenalty ?? '',
        serviceCharge: passenger?.serviceCharge ?? ''
      }))
    };
  }, [invoiceData]);

  useEffect(() => {
    if (invoiceData) {
      setFormValues({
        remarks: invoiceData?.remarks ?? '',
        usdSellingRate: invoiceData?.usdSellingRate || '',
        quotationExpireTime: invoiceData?.quotationExpireTime,
        passengersInfo: invoiceData?.passengersInfo?.map((passenger) => ({
          bookingInvoicePassengerDetailId:
            passenger.bookingInvoicePassengerDetailId,
          bookingPassengerId: passenger.bookingPassengerId,
          isChecked: passenger?.isChecked ?? false,
          refundPenalty: passenger?.refundPenalty ?? '',
          serviceCharge: passenger?.serviceCharge ?? ''
        }))
      });
    }
  }, [invoiceData]);

  useEffect(() => {
    if (invoiceData?.passengersInfo?.length) {
      setInitialPassengers(
        invoiceData.passengersInfo.map((p) => ({
          refundPenalty: p.refundPenalty ?? '',
          serviceCharge: p.serviceCharge ?? ''
        }))
      );
    }
  }, [invoiceData]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: defaultValues
  });

  const allFormData = watch();
  const passengersInfo = watch('passengersInfo');

  const recalculateTotals = () => {
    const subTotal = passengersInfo?.reduce((sum, passenger, index) => {
      const markup = parseFloat(invoiceData.passengersInfo[index]?.markup) || 0;
      const basePurchasePrice =
        parseFloat(invoiceData.passengersInfo[index]?.basePurchasePrice) || 0;
      const baseTaxPrice =
        parseFloat(invoiceData.passengersInfo[index]?.taxPurchasePrice) || 0;
      const discount =
        parseFloat(invoiceData.passengersInfo[index]?.discount) || 0;

      const refundPenalty = parseFloat(passenger.refundPenalty) || 0;
      const serviceCharge = parseFloat(passenger.serviceCharge) || 0;

      return (
        sum +
        (markup +
          basePurchasePrice +
          baseTaxPrice -
          discount -
          refundPenalty -
          serviceCharge)
      );
    }, 0);

    const convenienceFee = Math.ceil(
      (subTotal * invoiceData.convenienceFeeRate) / 100
    );

    const gTotal = subTotal - convenienceFee;

    setSubTotal(subTotal);
    setConvenienceFee(convenienceFee);
    setGrandTotal(gTotal);
  };

  useEffect(() => {
    recalculateTotals();
  }, [passengersInfo, allFormData]);

  const calculatePassengerTotal = (index) => {
    const watchedPassenger = passengersInfo[index] || {};
    const basePurchasePrice =
      parseFloat(invoiceData.passengersInfo[index]?.basePurchasePrice) || 0;
    const tax =
      parseFloat(invoiceData.passengersInfo[index]?.taxPurchasePrice) || 0;
    const markup = parseFloat(invoiceData.passengersInfo[index]?.markup) || 0;

    const discount =
      parseFloat(invoiceData.passengersInfo[index]?.discount) || 0;
    const penalty = parseFloat(watchedPassenger.refundPenalty) || 0;
    const serviceCharge = parseFloat(watchedPassenger.serviceCharge) || 0;

    return (
      basePurchasePrice + tax + markup - discount - penalty - serviceCharge
    );
  };

  const handleCheckboxChange = (index, checked) => {
    setValue(`passengersInfo.${index}.isChecked`, checked);

    if (!checked) {
      setValue(`passengersInfo.${index}.refundPenalty`, '');
      setValue(`passengersInfo.${index}.serviceCharge`, '');
    } else {
      const original = initialPassengers[index] || {};
      setValue(`passengersInfo.${index}.refundPenalty`, original.refundPenalty);
      setValue(`passengersInfo.${index}.serviceCharge`, original.serviceCharge);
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
          refundPenalty: '',
          serviceCharge: ''
        };
      }

      const original = initialPassengers[index] || {};

      return {
        ...passenger,
        isChecked: true,
        refundPenalty: original.refundPenalty ?? '',
        serviceCharge: original.serviceCharge ?? ''
      };
    });

    setValue('passengersInfo', updatedInfo, {
      shouldDirty: true,
      shouldTouch: true
    });
  };

  const { mutate: invoiceAddMutate, isLoading: invoiceAddUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddUpdateRefundInvoiceByPassenger',
      onSuccess: () => {
        navigate(-1);
      }
    });

  const onSubmit = (formData) => {
    if (grandTotal < 0) {
      return notifyError('Refund Amount must be greater than or equal to 0');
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
        refundPenalty: passenger.refundPenalty || 0,
        serviceCharge: passenger.serviceCharge || 0,
        basePurchasePrice: apiPassenger?.basePurchasePrice || 0, // Use value from API
        taxPurchasePrice: apiPassenger?.taxPurchasePrice || 0, // Use value from API
        discount: apiPassenger?.discount || 0, // Use value from API
        markup: apiPassenger?.markup || 0 // Use value from API
      };
    });

    const payload = {
      bookingId: parseFloat(bookingId),
      invoiceId: invoiceData?.invoiceId,
      convenienceFeeRate: invoiceData?.convenienceFeeRate,
      remarks: formData.remarks,
      usdSellingRate: formData?.usdSellingRate || 0,
      passengersInfo: sanitizedPassengers,
      quotationExpireTime: formData.quotationExpireTime
    };

    const totalValue = formData?.passengersInfo?.reduce((total, passenger) => {
      return (
        total +
        (parseFloat(passenger.refundPenalty) || 0) +
        (parseFloat(passenger.serviceCharge) || 0)
      );
    }, 0);

    if (totalValue <= 0) {
      // Show confirmation alert if totalValue <= 0
      Swal.fire({
        title: 'Are you sure?',
        text: 'Submit this Refund Invoice with 0 penalty and 0 service charge!',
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
                <td className="text-end">
                  <div className="d-flex gap-2 align-items-center justify-content-end">
                    <span className="fw-bold">Quotation Expire Time: </span>
                    <DatePickerController
                      control={control}
                      name="quotationExpireTime"
                      isClearable={false}
                    />
                  </div>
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
                    <td>{invoiceData?.passengersInfo[index]?.ticketNumber}</td>
                    <td>{invoiceData?.passengersInfo[index]?.passengerName}</td>
                    <td>
                      {invoiceData?.passengersInfo[index]?.passengerTypeName}
                    </td>
                    <td className="text-end">
                      {invoiceData.passengersInfo[
                        index
                      ].basePurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {invoiceData.passengersInfo[
                        index
                      ].taxPurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {invoiceData.passengersInfo[index].markup?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </td>
                    <td className="text-end">
                      {invoiceData.passengersInfo[
                        index
                      ].discount?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        disabled={!passengersInfo[index].isChecked}
                        value={passengersInfo[index]?.refundPenalty || ''}
                        {...register(`passengersInfo.${index}.refundPenalty`, {
                          valueAsNumber: true
                        })}
                      />
                      <div className="text-danger">
                        {
                          errors?.passengersInfo?.[index]?.refundPenalty
                            ?.message
                        }
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        disabled={!passengersInfo[index].isChecked}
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
                      <td
                        className="text-end fw-bold"
                        style={{ width: '150px' }}>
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
        </div>
        <div className="d-flex gap-3 pt-3">
          <h4>Remarks: </h4>
          <textarea
            rows={2}
            type="text"
            className="form-control table-input"
            {...register('remarks')}
          />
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
