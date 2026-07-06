import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import useFlightCreate from '../../../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../../../hooks/useFlightUpdate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const TicketManualRefund = ({
  bookingId = '',
  isUsdPayment,
  invoiceId = null,
  onClose = console.log(),
  refetchAllData
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isAddOnAncillaryRefundApproval = pathname === '/refund-approval';

  const {
    data: { data: invoiceInfo = {} } = {},
    isLoading: invoiceInfoLoading
  } = useQuery(
    [`/api/PendingManualRefund/GetInvoiceInfoForPayment/${bookingId}`],
    { enabled: !!bookingId }
  );

  const {
    data: { data: addOnsInvoiceInfo = {} } = {},
    isLoading: addOnsInvoiceInfoLoading
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForAddonsRefund/${invoiceId}`], {
    enabled: !!invoiceId && pathname === '/refund-approval'
  });

  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPaymentMethods'
  ]);

  const allowed = ['.csv', '.pdf', '.xlsx', '.doc', '.jpg', '.jpeg', '.png'];

  //#region validation schema and form methods
  const manualRefund_schema = yup.object().shape({
    paymentMethodId: yup.string().trim().required('Payment Method is required'),
    transactionId: yup.string().trim().required('Transaction Id is required'),
    evidence: yup
      .mixed()
      .required('Evidence is required.')
      .test(
        'fileFormat',
        `Only these formats are allowed: ${allowed.join(', ')}`,
        (value) =>
          !value ||
          allowed.some((ext) =>
            value.name?.toLowerCase().endsWith(ext.toLowerCase())
          )
      ),
    isCardType: yup.string().trim().notRequired(),
    paymentMethodCardInformationId: yup
      .string()
      .when('isCardType', (isCardType, schema) =>
        isCardType[0] === 'true'
          ? schema.required('Payment Card is required')
          : schema.notRequired()
      )
  });

  const { control, watch, handleSubmit, setValue, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(manualRefund_schema)
  });
  //#endregion

  //#region Payment for card
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [`/api/PaymentMethod/Get/${watch('paymentMethodId')}`],
    {
      enabled: !!watch('paymentMethodId')
    }
  );

  useEffect(() => {
    if (paymentMethodTypeDetails?.id) {
      setValue('isCardType', paymentMethodTypeDetails?.isCard);
    }
  }, [paymentMethodTypeDetails]);

  const { data: { data: paymentMethodCardOptions = [] } = {} } = useQuery(
    [
      `/api/PaymentMethodCardInformation/DropdownForPaymentMethods?paymentMethodId=${watch(
        'paymentMethodId'
      )}`
    ],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );
  //#endregion

  const { mutate: createPaymentRefund, isLoading: paymentRefundLoading } =
    useFlightCreate({
      endpoint: '/api/PendingManualRefund/AddInvoiceInfoForManualRefund',
      idempotencyKey: bookingId,
      isMultiPart: true,
      onSuccess: () => {
        navigate(-1);
      }
    });

  const {
    mutate: createAddOnsPaymentRefund,
    isLoading: addOnsPaymentRefundLoading
  } = useFlightUpdate({
    endpoint: '/api/AllTicket/InvoiceStatusUpdateForAddonsRefundApproval',
    idempotencyKey: bookingId,
    isMultiPart: true,
    onSuccess: () => {
      onClose();
      refetchAllData();
    }
  });

  const handleRefundSubmit = async (data) => {
    const payload = {
      bookingInvoiceId: isAddOnAncillaryRefundApproval
        ? addOnsInvoiceInfo?.bookingInvoiceId
        : invoiceInfo?.bookingInvoiceId,
      evidence: data?.evidence,
      transactionId: data?.transactionId,
      paymentMethodId: data?.paymentMethodId
    };

    if (data?.paymentMethodCardInformationId) {
      payload.paymentMethodCardInformationId =
        data?.paymentMethodCardInformationId;
    }

    isAddOnAncillaryRefundApproval
      ? createAddOnsPaymentRefund(payload)
      : createPaymentRefund(payload);
  };

  const handleReset = () => {
    reset();
    const fileInput = document.getElementById('val-evidence');
    if (fileInput) fileInput.value = '';
  };

  const renderContent = () => {
    if (
      isAddOnAncillaryRefundApproval ? addOnsInvoiceInfoLoading : invoiceInfoLoading
    ) {
      return <CustomLoading />;
    }

    if (
      !invoiceInfo?.bookingInvoiceId &&
      !addOnsInvoiceInfo?.bookingInvoiceId
    ) {
      return (
        <div className="alert alert-warning text-center" role="alert">
          No Data Found!
        </div>
      );
    }

    return (
      <>
        <div>
          <div className="row">
            <p className="col-md-5 fw-bold">Invoice Code:</p>
            <p className="col-md-7">
              {isAddOnAncillaryRefundApproval
                ? addOnsInvoiceInfo?.invoiceCode
                : invoiceInfo?.invoiceCode}
            </p>
          </div>
          <div className="row">
            <p className="col-md-5 fw-bold">Booking Invoice ID:</p>
            <p className="col-md-7">
              {isAddOnAncillaryRefundApproval
                ? addOnsInvoiceInfo?.bookingInvoiceId
                : invoiceInfo?.bookingInvoiceId}
            </p>
          </div>
          <div className="row">
            <p className="col-md-5 fw-bold">Amount in BDT:</p>
            <p className="col-md-7">
              {isAddOnAncillaryRefundApproval
                ? (addOnsInvoiceInfo?.amount?.toLocaleString('en-IN') ?? 0)
                : (invoiceInfo?.amount?.toLocaleString('en-IN') ?? 0)}
            </p>
          </div>
          {(isAddOnAncillaryRefundApproval && addOnsInvoiceInfo?.amountUsd) ||
            (!!isUsdPayment && (
              <div className="row">
                <p className="col-md-5 fw-bold">Amount in USD:</p>
                <p className="col-md-7">
                  {isAddOnAncillaryRefundApproval
                    ? (addOnsInvoiceInfo?.amountUsd?.toLocaleString('en-IN') ??
                      0)
                    : (invoiceInfo?.amountUsd?.toLocaleString('en-IN') ?? 0)}
                </p>
              </div>
            ))}
        </div>

        <form className="mt-4" onSubmit={handleSubmit(handleRefundSubmit)}>
          <div className="row mb-2">
            <div className="col-md-5 fw-bold">
              <label className="col-form-label" htmlFor="val-paymentMethodId">
                Payment Mode:<span className="text-danger">&nbsp;*</span>
              </label>
            </div>
            <div className="col-md-7">
              <Controller
                control={control}
                name={'paymentMethodId'}
                defaultValue={''}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <select
                      className={`form-select ${
                        error?.message ? 'border-danger' : ''
                      }`}
                      id="val-paymentMethodId"
                      {...field}>
                      <option value={''} hidden>
                        Select one
                      </option>
                      {paymentMethodOptions?.map(({ name = '', id = '' }) => (
                        <option value={id} key={id}>
                          {name}
                        </option>
                      ))}
                    </select>

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>

          {paymentMethodTypeDetails?.isCard && (
            <div className="row mb-2">
              <div className="col-md-5 fw-bold">
                <label
                  className="col-form-label"
                  htmlFor="val-paymentMethodCardInformationId">
                  Payment Card:<span className="text-danger">&nbsp;*</span>
                </label>
              </div>
              <div className="col-md-7">
                <Controller
                  control={control}
                  name={`paymentMethodCardInformationId`}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <select
                        className={`form-select ${
                          error?.message ? 'border-danger' : ''
                        }`}
                        id="val-paymentMethodCardInformationId"
                        disabled={!paymentMethodTypeDetails?.isCard}
                        {...field}>
                        <option value={''} hidden>
                          Select one
                        </option>
                        {paymentMethodCardOptions?.map(
                          ({ name = '', id = '' }) => (
                            <option value={id} key={id}>
                              {name}
                            </option>
                          )
                        )}
                      </select>

                      {!!error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </>
                  )}
                />
              </div>
            </div>
          )}

          <div className="row mb-2">
            <div className="col-md-5 fw-bold">
              <label className="col-form-label" htmlFor="val-transactionId">
                Transaction ID:<span className="text-danger">&nbsp;*</span>
              </label>
            </div>
            <div className="col-md-7">
              <Controller
                control={control}
                name={'transactionId'}
                defaultValue={''}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <input
                      className={`form-control ${
                        error?.message ? 'border-danger' : ''
                      }`}
                      type="text"
                      id="val-transactionId"
                      placeholder="Enter Transaction ID"
                      {...field}
                    />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-md-5 fw-bold">
              <label className="col-form-label" htmlFor="val-evidence">
                Evidence:<span className="text-danger">&nbsp;*</span>
              </label>
            </div>
            <div className="col-md-7">
              <Controller
                control={control}
                name={'evidence'}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <input
                      className={`form-control ${
                        error?.message ? 'border-danger' : ''
                      }`}
                      type="file"
                      id="val-evidence"
                      onChange={(e) => field.onChange(e.target.files[0])}
                    />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>

          <div className="d-flex gap-2 justify-content-end">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                isAddOnAncillaryRefundApproval
                  ? addOnsPaymentRefundLoading
                  : paymentRefundLoading
              }>
              Submit
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => handleReset()}
              disabled={
                isAddOnAncillaryRefundApproval
                  ? addOnsPaymentRefundLoading
                  : paymentRefundLoading
              }>
              Clear
            </button>
          </div>
        </form>
      </>
    );
  };

  return (
    <div className="ticket-manual-refund-container">{renderContent()}</div>
  );
};

export default TicketManualRefund;
