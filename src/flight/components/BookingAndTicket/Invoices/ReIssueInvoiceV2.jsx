import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { handleNumberInput } from '../../../helpers/utilities';
import useFlightCreate from '../../../hooks/useFlightCreate';
import CustomLoading from '../../SharedLayouts/CustomLoading';
import { notifyError } from '../../SharedLayouts/Toaster';

const ReIssueInvoiceV2 = ({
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
        increasedBasePurchasePrice: positiveNumberSchema,
        increasedTaxPurchasePrice: positiveNumberSchema,
        exemptAITTax: positiveNumberSchema,
        reissuePenalty: positiveNumberSchema,
        serviceCharge: positiveNumberSchema
      })
    )
  });

  const defaultValues = useMemo(() => {
    if (!invoiceData) {
      return {
        remarks: '',
        usdSellingRate: 0,
        passengersInfo: [],
        quotationExpireTime: null
      };
    }

    const passengers = invoiceData.passengersInfo ?? [];

    return {
      remarks: invoiceData?.remarks ?? '',
      usdSellingRate: invoiceData?.usdSellingRate || '',
      quotationExpireTime: invoiceData?.quotationExpireTime,
      passengersInfo: passengers.map((p) => ({
        bookingPassengerId: p.bookingPassengerId,
        bookingInvoicePassengerDetailId: p.bookingInvoicePassengerDetailId ?? 0,
        isChecked: !!p.isChecked, // force boolean
        increasedBasePurchasePrice: p.isChecked
          ? (p.increasedBasePurchasePrice ?? '')
          : '',
        increasedTaxPurchasePrice: p.isChecked
          ? (p.increasedTaxPurchasePrice ?? '')
          : '',
        exemptAITTax: p.isChecked ? (p.exemptAITTax ?? '') : '',
        increasedMarkupAmount: p.isChecked
          ? (p.increasedMarkupAmount ?? '')
          : '',
        reissuePenalty: p.isChecked ? (p.reissuePenalty ?? '') : '',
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

  // useEffect(() => {
  //   if (invoiceData) {
  //     setFormValues({
  //       remarks: invoiceData?.remarks ?? '',
  //       usdSellingRate: invoiceData?.usdSellingRate || '',
  //       quotationExpireTime: invoiceData?.quotationExpireTime,
  //       passengersInfo: invoiceData?.passengersInfo?.map((passenger) => ({
  //         bookingInvoicePassengerDetailId:
  //           passenger.bookingInvoicePassengerDetailId,
  //         bookingPassengerId: passenger.bookingPassengerId,
  //         isChecked: passenger?.isChecked ?? false,
  //         increasedBasePurchasePrice:
  //           passenger?.increasedBasePurchasePrice ?? '',
  //         increasedTaxPurchasePrice: passenger?.increasedTaxPurchasePrice ?? '',
  //         exemptAITTax: passenger?.exemptAITTax ?? '',
  //         increasedMarkupAmount: passenger?.increasedMarkupAmount ?? '',
  //         reissuePenalty: passenger?.reissuePenalty ?? '',
  //         serviceCharge: passenger?.serviceCharge ?? ''
  //       }))
  //     });
  //   }
  // }, [invoiceData]);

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
    defaultValues: defaultValues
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

  const recalculateTotals = () => {
    const subTotal = passengersInfo?.reduce((sum, passenger, index) => {
      const basePrice = parseFloat(passenger.increasedBasePurchasePrice) || 0;
      const taxPrice = parseFloat(passenger.increasedTaxPurchasePrice) || 0;
      const penalty = parseFloat(passenger.reissuePenalty) || 0;
      const service = parseFloat(passenger.serviceCharge) || 0;
      const markup = calculateIncreaseMarkup(index);

      return sum + basePrice + taxPrice + penalty + service + markup;
    }, 0);

    const convenienceFee = Math.ceil(
      (subTotal * invoiceData.convenienceFeeRate) / 100
    );

    const gTotal = subTotal + convenienceFee;

    setSubTotal(subTotal);
    setConvenienceFee(convenienceFee);
    setGrandTotal(gTotal);
  };

  useEffect(() => {
    recalculateTotals();
  }, [passengersInfo, allFormData]);

  useEffect(() => {
    if (invoiceData?.passengersInfo?.length) {
      setInitialPassengers(
        invoiceData.passengersInfo.map((p) => ({
          increasedBasePurchasePrice:
            p.increasedBasePurchasePrice > 0
              ? String(p.increasedBasePurchasePrice)
              : '',
          increasedTaxPurchasePrice:
            p.increasedTaxPurchasePrice > 0
              ? String(p.increasedTaxPurchasePrice)
              : '',
          exemptAITTax: p.exemptAITTax > 0 ? String(p.exemptAITTax) : '',
          reissuePenalty: p.reissuePenalty > 0 ? String(p.reissuePenalty) : '',
          serviceCharge: p.serviceCharge > 0 ? String(p.serviceCharge) : ''
        }))
      );
    }
  }, [invoiceData]);
  const handleCheckboxChange = (index, checked) => {
    setValue(`passengersInfo.${index}.isChecked`, checked);

    if (!checked) {
      setValue(`passengersInfo.${index}.increasedBasePurchasePrice`, '');
      setValue(`passengersInfo.${index}.increasedTaxPurchasePrice`, '');
      setValue(`passengersInfo.${index}.exemptAITTax`, '');
      setValue(`passengersInfo.${index}.reissuePenalty`, '');
      setValue(`passengersInfo.${index}.serviceCharge`, '');
    } else {
      const original = initialPassengers[index] || {};
      setValue(
        `passengersInfo.${index}.increasedBasePurchasePrice`,
        original.increasedBasePurchasePrice ?? ''
      );
      setValue(
        `passengersInfo.${index}.increasedTaxPurchasePrice`,
        original.increasedTaxPurchasePrice ?? ''
      );
      setValue(
        `passengersInfo.${index}.exemptAITTax`,
        original.exemptAITTax ?? ''
      );
      setValue(
        `passengersInfo.${index}.reissuePenalty`,
        original.reissuePenalty ?? ''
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

    const updatedInfo = passengersInfo.map((passenger, index) => {
      if (!checked) {
        return {
          ...passenger,
          isChecked: false,
          increasedBasePurchasePrice: '',
          increasedTaxPurchasePrice: '',
          exemptAITTax: '',
          reissuePenalty: '',
          serviceCharge: ''
        };
      }

      const original = initialPassengers[index] || {};

      return {
        ...passenger,
        isChecked: true,
        increasedBasePurchasePrice: original.increasedBasePurchasePrice ?? '',
        increasedTaxPurchasePrice: original.increasedTaxPurchasePrice ?? '',
        exemptAITTax: original.exemptAITTax ?? '',
        reissuePenalty: original.reissuePenalty ?? '',
        serviceCharge: original.serviceCharge ?? ''
      };
    });

    setValue('passengersInfo', updatedInfo, {
      shouldDirty: true,
      shouldTouch: true
    });
  };

  const calculatePassengerTotal = (index) => {
    const watchedPassenger = passengersInfo[index] || {};
    const basePrice =
      parseFloat(watchedPassenger.increasedBasePurchasePrice) || 0;
    const taxPrice =
      parseFloat(watchedPassenger.increasedTaxPurchasePrice) || 0;
    const penalty = parseFloat(watchedPassenger.reissuePenalty) || 0;
    const serviceCharge = parseFloat(watchedPassenger.serviceCharge) || 0;
    const markup = calculateIncreaseMarkup(index);

    return basePrice + taxPrice + markup + penalty + serviceCharge;
  };

  const calculateIncreaseMarkup = (index) => {
    const watchedPassenger = passengersInfo[index] || {};
    const apiData = invoiceData?.passengersInfo[index] || {};
    const basePrice = watchedPassenger.increasedBasePurchasePrice || 0;

    const percentValue = parseFloat(
      (basePrice * (apiData.markupRate / 100)).toFixed(2)
    );
    const flatValue = parseFloat(
      (
        (apiData.originalMarkupAmount * basePrice) /
        apiData.originalBasePurchasePrice
      ).toFixed(2)
    );

    const value =
      apiData.markupType === 'P'
        ? percentValue
        : apiData.markupType === 'F'
          ? flatValue
          : 0;

    return Math.ceil(value);
  };

  const markupType = (index) => {
    const apiData = invoiceData?.passengersInfo[index] || {};
    if (apiData.markupType === 'P') {
      const type = ` (${apiData.markupRate}%)`;
      return type;
    } else if (apiData.markupType === 'F') {
      const type = ` (${apiData.markupType})`;
      return type;
    } else {
      return '';
    }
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

    const sanitizedPassengers = formData?.passengersInfo?.map(
      (passenger, index) => ({
        ...passenger,
        bookingPassengerId: parseFloat(passenger.bookingPassengerId),
        bookingInvoicePassengerDetailId:
          parseFloat(passenger.bookingInvoicePassengerDetailId) || 0,
        increasedBasePurchasePrice: passenger.increasedBasePurchasePrice || 0,
        increasedTaxPurchasePrice: passenger.increasedTaxPurchasePrice || 0,
        exemptAITTax: passenger.exemptAITTax || 0,
        increasedMarkupAmount: calculateIncreaseMarkup(index) || 0,
        reissuePenalty: passenger.reissuePenalty || 0,
        serviceCharge: passenger.serviceCharge || 0
      })
    );

    for (const passenger of sanitizedPassengers) {
      if (passenger.increasedTaxPurchasePrice < passenger.exemptAITTax) {
        notifyError(
          `Exempt AIT Tax must be less than or equal to Increase Tax for this ticket number: ${passenger.ticketNumber}`
        );
        return;
      }
    }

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
                  <td style={{ width: '160px' }}>Increase Base</td>
                  <td style={{ width: '160px' }}>Increase Tax</td>
                  <td style={{ width: '160px' }}>Exempt AIT Tax</td>
                  <td style={{ width: '160px' }}>Increase Markup</td>
                  <td style={{ width: '160px' }}>Re-issue Penalty</td>
                  <td style={{ width: '160px' }}>Service Charge</td>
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

                    <td className="text-end">
                      {invoiceData.passengersInfo[
                        index
                      ].currentBasePurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {invoiceData.passengersInfo[
                        index
                      ].currentTaxPurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {invoiceData.passengersInfo[
                        index
                      ].currentMarkupAmount?.toLocaleString('en-IN') ?? 0}
                      {markupType(index)}
                    </td>
                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input "
                        disabled={!passengersInfo[index].isChecked}
                        value={
                          passengersInfo[index]?.increasedBasePurchasePrice ||
                          ''
                        }
                        {...register(
                          `passengersInfo.${index}.increasedBasePurchasePrice`,
                          { valueAsNumber: true }
                        )}
                      />
                      <div className="text-danger">
                        {
                          errors?.passengersInfo?.[index]
                            ?.increasedBasePurchasePrice?.message
                        }
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        disabled={!passengersInfo[index].isChecked}
                        value={
                          passengersInfo[index]?.increasedTaxPurchasePrice || ''
                        }
                        {...register(
                          `passengersInfo.${index}.increasedTaxPurchasePrice`,
                          { valueAsNumber: true }
                        )}
                      />{' '}
                      <div className="text-danger">
                        {
                          errors?.passengersInfo?.[index]
                            ?.increasedTaxPurchasePrice?.message
                        }
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        disabled={!passengersInfo[index].isChecked}
                        value={passengersInfo[index]?.exemptAITTax || ''}
                        {...register(`passengersInfo.${index}.exemptAITTax`, {
                          valueAsNumber: true
                        })}
                      />{' '}
                      <div className="text-danger">
                        {errors?.passengersInfo?.[index]?.exemptAITTax?.message}
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        onKeyDown={handleNumberInput}
                        className="form-control table-input"
                        disabled
                        value={calculateIncreaseMarkup(index) || ''}
                        {...register(
                          `passengersInfo.${index}.increasedMarkupAmount`,
                          { valueAsNumber: true }
                        )}
                      />
                      <div className="text-danger">
                        {
                          errors?.passengersInfo?.[index]?.increasedMarkupAmount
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
                        value={passengersInfo[index]?.reissuePenalty || ''}
                        {...register(`passengersInfo.${index}.reissuePenalty`, {
                          valueAsNumber: true
                        })}
                      />
                      <div className="text-danger">
                        {
                          errors?.passengersInfo?.[index]?.reissuePenalty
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
                  <td style={{ height: '40px' }}></td>
                </tr>
                <tr>
                  <td colSpan={12}></td>
                  <td className="fw-bold" colSpan={2}>
                    Sub Total
                  </td>
                  <td className="text-end fw-bold">
                    {subTotal?.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td colSpan={12}></td>
                  <td
                    className="fw-bold"
                    colSpan={
                      2
                    }>{`Convenience Fee(${invoiceData.convenienceFeeRate}%)(+)`}</td>
                  <td className="text-end fw-bold">
                    {convenienceFee?.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td colSpan={12}></td>
                  <td className="fw-bold" colSpan={2}>
                    Grand Total
                  </td>
                  <td className="text-end fw-bold">
                    {grandTotal?.toLocaleString('en-IN')}
                  </td>
                </tr>
                {!!invoiceData?.isUsdPayment && (
                  <>
                    <tr>
                      <td colSpan={12}></td>
                      <td className="fw-bold" colSpan={2}>
                        USD Rate
                      </td>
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
                      <td colSpan={12}></td>
                      <td className="fw-bold">Amount in USD</td>
                      <td className="text-end fw-bold" colSpan={2}>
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
          Total = Increase Base + Increase Tax + Increase Markup + Reissue
          Penalty + Service Charge <br />
          Grand Total = Sub Total + Convenience Fee <br />
          Increased Markup will be calculated based on &quot;Booking Original
          Base Price&quot; and &quot;Original Markup&quot;
        </p>
      </form>
    );
  };

  return <Fragment>{renderReissueInvoice()}</Fragment>;
};

export default ReIssueInvoiceV2;
