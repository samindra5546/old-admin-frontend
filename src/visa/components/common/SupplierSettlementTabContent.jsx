import { Button, Col, Row } from 'react-bootstrap';
import useHookForm from '../../../shared/hooks/useHookForm';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import { yupResolver } from '@hookform/resolvers/yup';
import { PurchaseValidation } from '../../../hotel/components/Reservation/Extranet/PurchaseValidation';
import { HotelBookingPreviewTitle } from '../../../hotel/components/Reservation/booking-preview/HotelBookingPreviewTitle';
import { HotelBookingInfo } from '../../../hotel/components/Reservation/booking-preview/HotelBookingInfo';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import Swal from 'sweetalert2';
import { FilePreviewItem } from '../../../shared/components/custom-uploader/custom-file-uploader/FilePreviewItem';
import FormLabel from '../../../shared/components/FormLabel';
import CustomFileUploader from '../../../shared/components/custom-uploader/custom-file-uploader/CustomFileUploader';
import { useWatch } from 'react-hook-form';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import {
  HOTEL_PAYMENT_STATUS,
  VISA_SETTLEMENT_STATUS
} from '../../../hotel/constants/constants';

export const SupplierSettlementTabContent = ({ bookingDetails }) => {
  const {
    id: bookingId,
    paymentStatus,
    totalPaid,
    inquiryNumber,
    visaBookingStatus,
    bookingDate
  } = bookingDetails;

  const {
    handleSubmit: handleSubmitPurchase,
    control: controlPurchase,
    setValue: setPurchaseFormValue
  } = useHookForm({
    resolver: yupResolver(PurchaseValidation),
    defaultValues: {
      invoiceType: 1
    }
  });

  // Watch for invoiceType changes
  const watchedInvoiceType = useWatch({
    control: controlPurchase,
    name: 'invoiceType'
  });

  const {
    data: reservationDetailsData,
    refetch: refetchGetByBookingData,
    isFetching: isReservationDetailsFetching
  } = useGetQuery(
    ['reservationDetailsData', bookingId, watchedInvoiceType],
    `/supplierSettlement?bookingId=${bookingId}&invoiceType=${watchedInvoiceType}`,
    {
      enabled: !!bookingId && !!watchedInvoiceType
    }
  );

  const {
    mutateAsync: reservationSettlementMutation,
    isLoading: isUpdatingReservationSettlement
  } = usePostMutation('/supplierSettlement', {
    Content: 'multipart/form-data',
    onSuccess: () => {
      refetchGetByBookingData();
    }
  });

  const { data: invoiceTypeOptions } = useGetQuery(
    ['invoiceTypeOptions'],
    `/supplierSettlement/invoiceTypes`,
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.value
        }))
    }
  );

  const onSubmitReservationSettlement = async (data) => {
    const formData = new FormData();

    formData.append('bookingId', bookingId);
    formData.append('supplierId', bookingDetails?.supplierId);
    formData.append('purchaseAmount', parseInt(data?.purchaseAmount));
    formData.append('purchaseDocument', data?.purchaseDocument);
    formData.append('invoiceType', watchedInvoiceType);

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to submit this purchase information',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, proceed'
    });

    if (result.isConfirmed) {
      await reservationSettlementMutation(formData);
    }
  };

  const bookingInfo = {
    bookingNumber: inquiryNumber,
    bookingDate: bookingDate,
    bookingStatus: visaBookingStatus,
    totalAmount: totalPaid,
    paymentStatus: paymentStatus
  };

  const isPaidBooking = paymentStatus === VISA_SETTLEMENT_STATUS.FULL_PAID;

  const isReservationNotFound =
    !reservationDetailsData ||
    reservationDetailsData?.code === 'RESERVATION_NOT_FOUND';

  return (
    <>
      <div className="booking-info-list mb-4">
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Booking Info</HotelBookingPreviewTitle>
          <HotelBookingInfo bookingInfo={bookingInfo} isUpdateMode />
        </div>
      </div>

      {isPaidBooking && (
        <div className="form-validation">
          <h4 className="border-bottom">Purchase Information</h4>
          <div className="form-group mb-3 row">
            <div className="col-lg-4">
              <FormLabel title="Invoice Type" required />
            </div>
            <div className="col-lg-6">
              <CustomSelect
                name="invoiceType"
                control={controlPurchase}
                options={invoiceTypeOptions}
                handleChange={(e, handler) => {
                  // Reset other dependent fields
                  setPurchaseFormValue('purchaseAmount', null);
                  setPurchaseFormValue('purchaseDocument', null);

                  // This handles setting 'invoiceType'
                  handler(e);
                }}
                inlineLabel={false}
                hideLabel
                placeholder="Select invoice type"
                isClearable
              />
            </div>
          </div>

          {isReservationDetailsFetching ? (
            <LoadingUI />
          ) : (
            <>
              <div className="form-group mb-3 row">
                <div className="col-lg-4">
                  <FormLabel title="Purchase Amount" required />
                </div>
                <div className="col-lg-4">
                  {isReservationNotFound ? (
                    <CustomInput
                      name="purchaseAmount"
                      type="number"
                      isNumberLeftAlign
                      control={controlPurchase}
                      inlineLabel={false}
                      hideLabel
                      placeholder="Write Purchase Amount"
                    />
                  ) : (
                    <p className="form-control-plaintext">
                      {reservationDetailsData.amount}
                    </p>
                  )}
                </div>
              </div>
              <div className="form-group mb-3 row">
                <div className="col-lg-4">
                  <FormLabel title="Purchase Document" required />
                </div>
                <div className="col-lg-6">
                  {isReservationNotFound ? (
                    <CustomFileUploader.Single
                      control={controlPurchase}
                      name="purchaseDocument"
                      btnText="Browse"
                      acceptedFileTypes={{
                        'application/pdf': [],
                        'image/png': [],
                        'image/jpeg': [],
                        'image/jpg': []
                      }}
                      placeholder="Drop your file here or click to browse"
                    />
                  ) : (
                    <div className="form-control-plaintext">
                      <FilePreviewItem
                        value={reservationDetailsData?.documentPath}
                        onDelete={() => {}}
                        isPreview
                      />
                    </div>
                  )}
                </div>
              </div>

              {isReservationNotFound && (
                <Row className="mt-4">
                  <Col className="d-flex justify-content-end gap-4">
                    <Button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSubmitPurchase(onSubmitReservationSettlement)(e);
                      }}
                      disabled={isUpdatingReservationSettlement}
                      variant="secondary"
                      type="button">
                      {'Confirm'}
                    </Button>
                  </Col>
                </Row>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
};

function LoadingUI() {
  return <Loader size={80} />;
}

