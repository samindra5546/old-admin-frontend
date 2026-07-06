import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useParams } from 'react-router-dom';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertHyphenatedToTitleCase } from '../../utilities/helperUtils';
import AddOnsRefundInvoice from '../components/BookingAndTicket/Invoices/AddOnsRefundInvoice';
import PaymentReversalInvoice from '../components/BookingAndTicket/Invoices/PaymentReversalInvoice';
import ReIssueInvoiceV2 from '../components/BookingAndTicket/Invoices/ReIssueInvoiceV2';
import RefundInvoiceV2 from '../components/BookingAndTicket/Invoices/RefundInvoiceV2';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import AncillaryRefundInvoice from '../components/BookingAndTicket/Invoices/AncillaryRefundInvoice';

const GenerateNewInvoice = () => {
  const { parentMenu = '', invoiceId, bookingId } = useParams();
  const dynamicActiveMenu = convertHyphenatedToTitleCase(parentMenu);
  const [reissueInvoiceData, setReissueInvoiceData] = useState({});
  const [refundInvoiceData, setRefundInvoiceData] = useState({});
  const [addOnsRefundInvoiceData, setAddOnsRefundInvoiceData] = useState({});
  const [ancillaryRefundInvoiceData, setAncillaryRefundInvoiceData] = useState(
    {}
  );
  const [paymentReverseInvoiceData, setPaymentReverseInvoiceData] = useState(
    {}
  );
  const [invoiceType, setInvoiceType] = useState(null);
  const { register, handleSubmit, setValue, reset } = useForm();
  const { search } = useLocation();
  const invoiceTypeFromParent = parseInt(search.slice(6));

  // Reissue Invoice
  const { isLoading: reissueInvoiceDataLoading } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForReissueByPassenger/${parseInt(bookingId)}`
    ],
    {
      enabled:
        Boolean(bookingId) && Boolean(!invoiceId) && Boolean(invoiceType === 1),
      onSuccess: ({ data }) => {
        setReissueInvoiceData(data);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const { isLoading: reissueInvoiceDataLoadingForUpdate } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForReissueByPassengerForUpdate/${parseInt(invoiceId)}`,
      invoiceId
    ],
    {
      enabled: Boolean(invoiceId) && Boolean(invoiceTypeFromParent === 2),
      onSuccess: ({ data }) => {
        setReissueInvoiceData(data);

        let invoiceType = null;

        if (data.invoiceTypeId === 2) {
          invoiceType = 1;
        } else if (data.invoiceTypeId === 3) {
          invoiceType = 2;
        } else if (data.invoiceTypeId === 5) {
          invoiceType = 3;
        } else if (data.invoiceTypeId === 6 || data.invoiceTypeId === 7) {
          invoiceType = 4;
        } else if (data.invoiceTypeId === 8 || data.invoiceTypeId === 9) {
          invoiceType = 5;
        }

        setInvoiceType(invoiceType);
        setValue('invoiceType', invoiceType);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  //Refund Invoice
  const { isLoading: refundInvoiceDataLoading } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForRefundByPassenger/${parseInt(bookingId)}`
    ],
    {
      enabled:
        Boolean(bookingId) && Boolean(!invoiceId) && Boolean(invoiceType === 2),
      onSuccess: ({ data }) => {
        setRefundInvoiceData(data);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  // Refund
  const { isLoading: refundInvoiceDataLoadingForUpdate } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForRefundByPassengerForUpdate/${parseInt(invoiceId)}`,
      invoiceId
    ],
    {
      enabled: Boolean(invoiceId) && Boolean(invoiceTypeFromParent === 3),
      onSuccess: ({ data }) => {
        setRefundInvoiceData(data);

        let invoiceType = null;

        if (data.invoiceTypeId === 2) {
          invoiceType = 1;
        } else if (data.invoiceTypeId === 3) {
          invoiceType = 2;
        } else if (data.invoiceTypeId === 5) {
          invoiceType = 3;
        } else if (data.invoiceTypeId === 6 || data.invoiceTypeId === 7) {
          invoiceType = 4;
        } else if (data.invoiceTypeId === 8 || data.invoiceTypeId === 9) {
          invoiceType = 5;
        }

        setInvoiceType(invoiceType);
        setValue('invoiceType', invoiceType);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  // Payment Reversal Invoice
  const { isLoading: paymentReverseInvoiceDataLoading } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForPaymentReversalByBookingId/${parseInt(bookingId)}`
    ],
    {
      enabled:
        Boolean(bookingId) && Boolean(!invoiceId) && Boolean(invoiceType === 3),
      onSuccess: ({ data }) => {
        setPaymentReverseInvoiceData(data);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  // Payment Reversal
  const { isLoading: paymentReverseInvoiceDataLoadingForUpdate } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForPaymentReversalByInvoiceId/${parseInt(invoiceId)}`,
      invoiceId
    ],
    {
      enabled: Boolean(invoiceId) && Boolean(invoiceTypeFromParent === 5),
      onSuccess: ({ data }) => {
        setPaymentReverseInvoiceData(data);

        let invoiceType = null;

        if (data.invoiceTypeId === 2) {
          invoiceType = 1;
        } else if (data.invoiceTypeId === 3) {
          invoiceType = 2;
        } else if (data.invoiceTypeId === 5) {
          invoiceType = 3;
        } else if (data.invoiceTypeId === 6 || data.invoiceTypeId === 7) {
          invoiceType = 4;
        } else if (data.invoiceTypeId === 8 || data.invoiceTypeId === 9) {
          invoiceType = 5;
        }

        setInvoiceType(invoiceType);
        setValue('invoiceType', invoiceType);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  //Add Ons Refund Invoice
  const { isLoading: addOnsRefundInvoiceDataLoading } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForAddonsRefundByPassenger/${parseInt(bookingId)}`
    ],
    {
      enabled:
        Boolean(bookingId) && Boolean(!invoiceId) && Boolean(invoiceType === 4),
      onSuccess: ({ data }) => {
        setAddOnsRefundInvoiceData(data);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  //Add Ons Refund Invoice
  const { isLoading: addOnsRefundInvoiceDataLoadingForUpdate } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForAddonsRefundByInvoiceId/${parseInt(invoiceId)}`,
      invoiceId
    ],
    {
      enabled: Boolean(invoiceId) && Boolean(invoiceTypeFromParent === 6 || invoiceTypeFromParent === 7),
      onSuccess: ({ data }) => {
        setAddOnsRefundInvoiceData(data);

        let invoiceType = null;

        if (data.invoiceTypeId === 2) {
          invoiceType = 1;
        } else if (data.invoiceTypeId === 3) {
          invoiceType = 2;
        } else if (data.invoiceTypeId === 5) {
          invoiceType = 3;
        } else if (data.invoiceTypeId === 6 || data.invoiceTypeId === 7) {
          invoiceType = 4;
        } else if (data.invoiceTypeId === 8 || data.invoiceTypeId === 9) {
          invoiceType = 5;
        }

        setInvoiceType(invoiceType);
        setValue('invoiceType', invoiceType);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  // Ancillary Refund Invoice By Passenger
  const { isLoading: ancillaryRefundInvoiceDataLoading } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForAncillaryLoungeRefundByPassenger/${parseInt(bookingId)}`
    ],
    {
      enabled:
        Boolean(bookingId) && Boolean(!invoiceId) && Boolean(invoiceType === 5),
      onSuccess: ({ data }) => {
        setAncillaryRefundInvoiceData(data);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  // Ancillary Refund Invoice By InvoiceId
  const { isLoading: ancillaryRefundInvoiceDataLoadingForUpdate } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForAncillaryLoungeRefundByInvoiceId/${parseInt(invoiceId)}`,
      invoiceId
    ],
    {
      enabled: Boolean(invoiceId) && Boolean(invoiceTypeFromParent === 8 || invoiceTypeFromParent === 9),
      onSuccess: ({ data }) => {
        setAncillaryRefundInvoiceData(data);

        let invoiceType = null;

        if (data.invoiceTypeId === 2) {
          invoiceType = 1;
        } else if (data.invoiceTypeId === 3) {
          invoiceType = 2;
        } else if (data.invoiceTypeId === 5) {
          invoiceType = 3;
        } else if (data.invoiceTypeId === 6 || data.invoiceTypeId === 7) {
          invoiceType = 4;
        } else if (data.invoiceTypeId === 8 || data.invoiceTypeId === 9) {
          invoiceType = 5;
        }

        setInvoiceType(invoiceType);
        setValue('invoiceType', invoiceType);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const onSubmit = (data) => {
    setInvoiceType(parseInt(data.invoiceType));
  };

  return (
    <div>
      <PageTitle
        activeMenu={dynamicActiveMenu || 'All Tickets'}
        motherMenu="Bookings & Tickets"
        subMenus={['Generate New Invoice']}
        isBack={true}
      />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Generate New Invoice</h4>
        </div>
        <div className="card-body">
          <div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="row">
                <div className="col-lg-8">
                  <div className="form-group row">
                    <label
                      className="col-lg-3 col-form-label"
                      htmlFor="val-invoiceType">
                      Invoice Type:
                    </label>
                    <div className="col-lg-4">
                      <select
                        disabled={!!invoiceId}
                        className="form-select"
                        id="val-invoiceType"
                        name="val-invoiceType"
                        defaultValue={''}
                        {...register('invoiceType')}>
                        <option value="" hidden>
                          --- Select One ---
                        </option>

                        <PermissionWrapper
                          componentCode={
                            FlightComponentCode.GenerateReIssueInvoice
                          }>
                          <option value={1}>Re-issue Invoice</option>
                        </PermissionWrapper>
                        <PermissionWrapper
                          componentCode={
                            FlightComponentCode.GenerateRefundInvoice
                          }>
                          <option value={2}>Refund Invoice</option>
                        </PermissionWrapper>
                        <PermissionWrapper
                          componentCode={
                            FlightComponentCode.GeneratePaymentReverseInvoice
                          }>
                          <option value={3}>Payment Reversal Invoice</option>
                        </PermissionWrapper>
                        <PermissionWrapper
                          componentCode={
                            FlightComponentCode.GenerateAddOnsRefundInvoice
                          }>
                          <option value={4}>Add Ons Refund Invoice</option>
                        </PermissionWrapper>
                        <PermissionWrapper
                          componentCode={
                            FlightComponentCode.GenerateAncillaryRefundInvoice
                          }>
                          <option value={5}>Ancillary Refund Invoice</option>
                        </PermissionWrapper>
                      </select>
                    </div>
                    <div className="col-lg-4">
                      <button
                        disabled={!!invoiceId}
                        type="submit"
                        className="btn btn-primary me-2">
                        Apply
                      </button>
                      <button
                        disabled={!!invoiceId}
                        type="button"
                        onClick={() => {
                          setInvoiceType(null);
                          reset();
                        }}
                        className="btn btn-danger me-2">
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div>
            {invoiceId &&
              reissueInvoiceDataLoadingForUpdate &&
              invoiceTypeFromParent === 2 && <CustomLoading />}
            {invoiceType === 1 && (
              <ReIssueInvoiceV2
                invoiceData={reissueInvoiceData}
                invoiceId={invoiceId}
                isLoading={reissueInvoiceDataLoading}
                isLoadingUpdate={reissueInvoiceDataLoadingForUpdate}
              />
            )}
            {invoiceId &&
              refundInvoiceDataLoadingForUpdate &&
              invoiceTypeFromParent === 3 && <CustomLoading />}
            {invoiceType === 2 && (
              <RefundInvoiceV2
                invoiceData={refundInvoiceData}
                invoiceId={invoiceId}
                isLoading={refundInvoiceDataLoading}
                isLoadingUpdate={refundInvoiceDataLoadingForUpdate}
              />
            )}
            {invoiceId &&
              paymentReverseInvoiceDataLoadingForUpdate &&
              invoiceTypeFromParent === 5 && <CustomLoading />}
            {invoiceType === 3 && (
              <PaymentReversalInvoice
                invoiceData={paymentReverseInvoiceData}
                invoiceId={invoiceId}
                isLoading={paymentReverseInvoiceDataLoading}
                isLoadingUpdate={paymentReverseInvoiceDataLoadingForUpdate}
              />
            )}

            {/* addons refund invoice */}
            {invoiceId &&
              addOnsRefundInvoiceDataLoadingForUpdate &&
              (invoiceTypeFromParent === 6 || invoiceTypeFromParent === 7) && <CustomLoading />}
            {invoiceType === 4 && (
              <AddOnsRefundInvoice
                invoiceData={addOnsRefundInvoiceData}
                invoiceId={invoiceId}
                isLoading={addOnsRefundInvoiceDataLoading}
                isLoadingUpdate={addOnsRefundInvoiceDataLoadingForUpdate}
              />
            )}

            {/* ancillary refund invoice */}
            {invoiceId &&
              ancillaryRefundInvoiceDataLoadingForUpdate &&
              (invoiceTypeFromParent === 8 || invoiceTypeFromParent === 9) && <CustomLoading />}
            {invoiceType === 5 && (
              <AncillaryRefundInvoice
                invoiceData={ancillaryRefundInvoiceData}
                invoiceId={invoiceId}
                isLoading={ancillaryRefundInvoiceDataLoading}
                isLoadingUpdate={ancillaryRefundInvoiceDataLoadingForUpdate}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenerateNewInvoice;
