import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { CustomInput } from '../../../tour/components/hook-form-components';
import VisaBookingInvoiceModal from '../booking-details/VisaBookingDetailsInvoiceContainer';
import { VisaBookingPaymentClaimTable } from './payment-claim-table';
import { VisaBookingPaymentHistoryTable } from './payment-history-table';

const VisaBookingPaymentTabBody = ({
  paymentData,
  country,
  isPaymentsLoading,
  claimPayment,
  claimData,
  setClaimData
}) => {
  const [defaultState, setDefaultState] = useState({
    visaBookingId: paymentData?.claimGenerationBookingResponse?.id,
    inquiryNumber: paymentData?.claimGenerationBookingResponse?.inquiryNumber,
    country
  });
  const visaBookingPaymentSchema = yup.object().shape({
    inquiryNumber: yup.string().trim().required('Request ID is required'),
    country: yup.string().required('Country is required')
  });
  const {
    handleSubmit,
    setValue,
    control,
    getValues,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaBookingPaymentSchema),
    defaultValues: defaultState
  });

  const [rowId, setRowID] = useState(false);

  return (
    <Fragment>
      <div className="card">
        <AppCardHeader title="Payment Claim" />

        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-lg-6">
                <CustomInput
                  control={control}
                  name="inquiryNumber"
                  label="Request ID"
                  placeholder="Request ID"
                  conditions={{ disabled: true, readOnly: true }}
                  isRequired
                />
              </div>
              <div className="col-lg-6">
                <CustomInput
                  control={control}
                  name="country"
                  label="Country Name"
                  placeholder="Country Name"
                  conditions={{ disabled: true, readOnly: true }}
                  isRequired
                />
              </div>
            </div>
            <VisaBookingPaymentClaimTable
              tableData={paymentData?.claimGenerationBookingResponse || []}
              claimData={claimData}
              setClaimData={setClaimData}
              clientPaymentFetchLoading={isPaymentsLoading}
            />
            <div className="d-flex justify-content-end align-items-center gap-2">
              <button
                type="reset"
                className="btn btn-outline-secondary"
                onClick={() =>
                  setClaimData((prev) =>
                    prev.updateMode
                      ? { ...prev, amount: prev.updateValue, error: '' }
                      : { amount: '', id: null, error: '' }
                  )
                }>
                Reset
              </button>
              <button
                className="btn btn-primary d-block"
                type="button"
                onClick={claimPayment}
                disabled={!claimData?.amount || claimData?.error}>
                {claimData.id ? 'Update' : 'Save'}
              </button>
              {claimData?.updateMode && (
                <button
                  className="btn btn-danger d-block"
                  type="button"
                  onClick={() =>
                    setClaimData({ amount: '', id: null, error: '' })
                  }>
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      {!!paymentData && (
        <VisaBookingPaymentHistoryTable
          paymentData={paymentData}
          setRowID={setRowID}
          setClaimData={setClaimData}
        />
      )}
      {rowId ? (
        <VisaBookingInvoiceModal
          rowId={rowId}
          notificationArea="VISA_BOOKING_PAYMENT"
          bookingId={paymentData?.claimGenerationBookingResponse?.id}
          setShow={setRowID}
          show={rowId}
        />
      ) : null}
      {/* {false ? (
                <BookingInvoiceModal
                  bookingId={0}
                  setShow={() => {}}
                  show={false}
                />
              ) : null} */}
    </Fragment>
  );
};

export default VisaBookingPaymentTabBody;

