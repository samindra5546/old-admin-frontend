import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { handleNumberInput } from '../../../helpers/utilities';
import useFlightCreate from '../../../hooks/useFlightCreate';
import CustomLoading from '../../SharedLayouts/CustomLoading';
import { notifyError } from '../../SharedLayouts/Toaster';

const invoiceData = {
  invoiceTypeId: 4,
  bookingId: 4039,
  invoiceId: 0,
  invoiceCode: null,
  bookingCode: 'FT2601FS2606UX524844',
  bookingDate: '2026-01-26T18:52:48.448Z',
  uniqueTransID: 'UT2601HY2606DI505786',
  pnr: '08XA4K',
  airlinePNR: '08XA4K',
  subTotal: 500,
  convenienceFeeRate: 0,
  convenienceFeeAmount: 0,
  grandTotal: 500,
  usdSellingRate: 0,
  isUsdPayment: false,
  grandTotalUsd: 0,
  remarks: null,
  quotationStatus: null,
  quotationStatusName: '',
  passengersInfo: [
    {
      isChecked: true,
      bookingPassengerId: 5880,
      bookingInvoicePassengerDetailId: 0,
      ticketNumber: '7792411138815',
      passengerName: 'Aurnab Das',
      passengerTypeId: 1,
      passengerTypeName: 'ADT',
      purchasePrice: 500
    },
    {
      isChecked: true,
      bookingPassengerId: 5880,
      bookingInvoicePassengerDetailId: 0,
      ticketNumber: '7792411138815',
      passengerName: 'Aurnab Das',
      passengerTypeId: 1,
      passengerTypeName: 'ADT',
      purchasePrice: 200
    }
  ]
};

const AddOnsRefundInvoice = ({
  // invoiceData,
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
    remarks: yup.string().optional(),
    usdSellingRate: positiveNumberSchema,
    passengersInfo: yup.array().of(
      yup.object({
        purchasePrice: positiveNumberSchema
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
        isChecked: !!p.isChecked, // force boolean
        purchasePrice: p.isChecked ? (p.purchasePrice ?? '') : ''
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
      const service = parseFloat(passenger.purchasePrice) || 0;

      return sum + service;
    }, 0);

    const convenienceFee = Math.ceil(
      (subTotal * invoiceData.convenienceFeeRate) / 100
    );

    const gTotal = subTotal + convenienceFee;

    setGrandTotal(gTotal);
  };

  useEffect(() => {
    recalculateTotals();
  }, [passengersInfo, allFormData]);

  useEffect(() => {
    if (invoiceData?.passengersInfo?.length) {
      setInitialPassengers(
        invoiceData.passengersInfo.map((p) => ({
          purchasePrice: p.purchasePrice > 0 ? String(p.purchasePrice) : ''
        }))
      );
    }
  }, [invoiceData]);

  const handleCheckboxChange = (index, checked) => {
    setValue(`passengersInfo.${index}.isChecked`, checked);

    if (!checked) {
      setValue(`passengersInfo.${index}.purchasePrice`, '');
    } else {
      const original = initialPassengers[index] || {};
      setValue(
        `passengersInfo.${index}.purchasePrice`,
        original.purchasePrice ?? ''
      );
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
          purchasePrice: ''
        };
      }

      const original = initialPassengers[index] || {};

      return {
        ...passenger,
        isChecked: true,
        purchasePrice: original.purchasePrice ?? ''
      };
    });

    setValue('passengersInfo', updatedInfo, {
      shouldDirty: true,
      shouldTouch: true
    });
  };

  const calculatePassengerTotal = (index) => {
    const watchedPassenger = passengersInfo[index] || {};
    const purchasePrice = parseFloat(watchedPassenger.purchasePrice) || 0;

    return purchasePrice;
  };

  const { mutate: invoiceAddMutate, isLoading: invoiceAddUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/AllTicket/AddUpdateReissueInvoiceByPassenger',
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
      purchasePrice: passenger.purchasePrice || 0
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
      grandTotal: grandTotal || 0,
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
      // return (Math.ceil(usd * 100) / 100)?.toLocaleString('en-IN');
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
                    <td>{invoiceData?.passengersInfo[index]?.ticketNumber}</td>
                    <td>{invoiceData?.passengersInfo[index]?.passengerName}</td>
                    <td>
                      {invoiceData?.passengersInfo[index]?.passengerTypeName}
                    </td>
                    <td>{invoiceData?.passengersInfo[index]?.purchasePrice}</td>

                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        disabled={!passengersInfo[index].isChecked}
                        value={passengersInfo[index]?.purchasePrice || ''}
                        {...register(`passengersInfo.${index}.purchasePrice`, {
                          valueAsNumber: true
                        })}
                      />
                      <div className="text-danger">
                        {
                          errors?.passengersInfo?.[index]?.purchasePrice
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
                  <td style={{ height: '40px' }}></td>
                </tr>
                <tr>
                  <td colSpan={6}></td>
                  <td className="fw-bold">Grand Total</td>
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
      </form>
    );
  };

  return <Fragment>{renderReissueInvoice()}</Fragment>;
};

export default AddOnsRefundInvoice;
