import { Button, Col, Container, Row } from 'react-bootstrap';
import { useHotelPatch } from '../../../api/hotelQueryClient';
import useHookForm from '../../../../shared/hooks/useHookForm';
import CustomModal from '../../../../shared/components/CustomModal';
import {
  CustomInput,
  CustomSelect
} from '../../../../shared/hook-form-components';
import { yupResolver } from '@hookform/resolvers/yup';
import { hotelReferenceSchema } from './ReservationValidation';
import { PurchaseValidation } from './PurchaseValidation';
import { HotelBookingPreviewTitle } from '../booking-preview/HotelBookingPreviewTitle';
import { HotelBookingInfo } from '../booking-preview/HotelBookingInfo';
import { useGetQuery, usePostMutation } from '../../../../shared/api/Mutations';
import Swal from 'sweetalert2';
import { FilePreviewItem } from '../../../../shared/components/custom-uploader/custom-file-uploader/FilePreviewItem';
import FormLabel from '../../../../shared/components/FormLabel';
import CustomFileUploader from '../../../../shared/components/custom-uploader/custom-file-uploader/CustomFileUploader';
import { HOTEL_PAYMENT_STATUS } from '../../../constants/constants';
import { useWatch } from 'react-hook-form';
import Loader from '../../../../flight/components/SharedLayouts/Loader';

/**
 * Good to know:
 * The preview feature is currently not implemented.
 * It is planned for a future update.
 */

export const ReservationModal = ({
  singleReservationDetailsForEdit,
  handleCloseModal,
  fetchSearchResults
}) => {
  const bookingId = singleReservationDetailsForEdit?.id;

  const {
    handleSubmit: handleSubmitPurchase,
    control: controlPurchase,
    setValue: setPurchaseFormValue
  } = useHookForm({
    resolver: yupResolver(PurchaseValidation)
  });

  // Watch for invoiceType changes
  const watchedInvoiceType = useWatch({
    control: controlPurchase,
    name: 'invoiceType'
  });

  // get hotel reference number by booking id
  const {
    data: hotelReferenceData,

    isFetching: isHotelReferenceFetching
  } = useGetQuery(
    ['hotelReferenceData', bookingId],
    `/bookings/reference/${bookingId}`,
    {
      enabled: !!bookingId
    }
  );

  const {
    data: reservationDetailsData,
    refetch: refetchGetByBookingData,
    isFetching: isReservationDetailsFetching
  } = useGetQuery(
    ['reservationDetailsData', bookingId, watchedInvoiceType],
    `/supplierSettlements?bookingId=${bookingId}&invoiceType=${watchedInvoiceType}`,
    {
      enabled: !!bookingId && !!watchedInvoiceType
    }
  );

  const { mutate: PutBookingMutation, isLoading: isUpdatingBooking } =
    useHotelPatch(`/bookings/${bookingId}`, {
      onSuccess: () => {
        fetchSearchResults();
        handleCloseModal();
      }
    });

  const {
    mutateAsync: reservationSettlementMutation,
    isLoading: isUpdatingReservationSettlement
  } = usePostMutation('/supplierSettlements', {
    Content: 'multipart/form-data',
    onSuccess: () => {
      refetchGetByBookingData();
    }
  });

  const { data: invoiceTypeOptions } = useGetQuery(
    ['invoiceTypeOptions'],
    `/supplierSettlements/invoiceTypes`,
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const { handleSubmit: handleSubmitReference, control: controlReference } =
    useHookForm({
      resolver: yupResolver(hotelReferenceSchema)
    });

  const onSubmitReference = (formData) => {
    const payload = {
      hotelReference: formData?.hotelReference
    };
    PutBookingMutation(payload);
  };

  const onSubmitReservationSettlement = async (data) => {
    const formData = new FormData();

    formData.append('bookingId', bookingId);
    formData.append('purchaseAmount', parseInt(data?.purchaseAmount));
    formData.append('commissionAmount', parseInt(data?.commissionAmount));
    formData.append('purchaseDocument', data?.purchaseDocument);
    formData.append('invoiceType', watchedInvoiceType);

    // Confirmation dialog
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
      reservationSettlementMutation(formData);
    }
  };

  const bookingInfo = {
    bookingNumber: singleReservationDetailsForEdit?.bookingNumber,
    bookingDate: singleReservationDetailsForEdit?.bookingDate,
    bookingStatus: singleReservationDetailsForEdit?.bookingStatus,
    totalAmount: singleReservationDetailsForEdit?.totalPaid,
    paymentStatus: singleReservationDetailsForEdit?.paymentStatus
  };

  const isPaidBooking =
    singleReservationDetailsForEdit?.paymentStatus ===
    HOTEL_PAYMENT_STATUS.SUCCESS;

  // const columnHelper = createColumnHelper();

  // columns for settlement preview table
  // const previewColumns = [
  //   columnHelper.accessor('particularName', {
  //     header: () => <span>Name</span>,
  //     cell: (props) => <span>{props.getValue()}</span>
  //   }),
  //   columnHelper.accessor('amount', {
  //     header: () => <span>Debit</span>,
  //     cell: (props) => (
  //       <div className="text-right">
  //         {props.row.original.transactionType === 'DEBIT'
  //           ? props.getValue()?.toFixed(2)
  //           : '-'}
  //       </div>
  //     )
  //   }),
  //   columnHelper.accessor('amount', {
  //     header: () => <span>Credit</span>,
  //     cell: (props) => (
  //       <div className="text-right">
  //         {props.row.original.transactionType === 'CREDIT'
  //           ? props.getValue()?.toFixed(2)
  //           : '-'}
  //       </div>
  //     )
  //   })
  // ];

  const isReservationNotFound =
    !reservationDetailsData ||
    reservationDetailsData?.code === 'RESERVATION_NOT_FOUND';

  return (
    <CustomModal
      title="Update"
      showModal={!!singleReservationDetailsForEdit}
      onClose={handleCloseModal}>
      <Container fluid>
        {/* Booking info preview */}
        <div className="booking-info-list mb-4">
          <div className="booking-info-item">
            <HotelBookingPreviewTitle>Booking Info</HotelBookingPreviewTitle>
            <HotelBookingInfo bookingInfo={bookingInfo} isUpdateMode />
          </div>
        </div>

        {isPaidBooking && (
          <>
            {/* first form - hotel reference */}
            <form
              className="form-validation mb-4"
              onSubmit={handleSubmitReference(onSubmitReference)}>
              <Row className="mb-4">
                <h4 className="border-bottom">Reference Information</h4>
                <div className="form-group mb-3 row">
                  <div className="col-lg-4">
                    <FormLabel title="Hotel Reference" />
                  </div>
                  <div className="col-lg-6">
                    {isHotelReferenceFetching ? (
                      <LoadingUI />
                    ) : (
                      <p className="mt-2">
                        {hotelReferenceData?.data?.hotelReference || 'N/A'}
                      </p>
                    )}
                  </div>
                </div>
              </Row>
            </form>

            {/* second form - purchase information - only show for paid status */}
            <form
              className="form-validation"
              onSubmit={handleSubmitPurchase(onSubmitReservationSettlement)}>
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
                      setPurchaseFormValue('commissionAmount', null);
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
                          placeholder="Enter Purchase Amount"
                        />
                      ) : (
                        <p className="form-control-plaintext">
                          {reservationDetailsData?.amount}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="form-group mb-3 row">
                    <div className="col-lg-4">
                      <FormLabel title="Commission Amount" required />
                    </div>
                    <div className="col-lg-4">
                      {isReservationNotFound ? (
                        <CustomInput
                          name="commissionAmount"
                          type="number"
                          isNumberLeftAlign
                          control={controlPurchase}
                          inlineLabel={false}
                          hideLabel
                          placeholder="Enter Commission Amount"
                        />
                      ) : (
                        <p className="form-control-plaintext">
                          {reservationDetailsData?.commissionAmount}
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

                  {/* {showPreview && (
                  <div className="mt-4">
                    <h4 className="border-bottom">Settlement Preview</h4>
                    <CustomTable
                      columns={previewColumns}
                      data={reservationSettlementPreviewData || []}
                      isLoading={isReservationSettlementPreviewDataFetching}
                      isHideSearch
                      isHidePagination
                    />
                  </div>
                )} */}

                  {isReservationNotFound && (
                    <Row className="mt-4">
                      <Col className="d-flex justify-content-end gap-4">
                        <Button
                          disabled={isUpdatingReservationSettlement}
                          variant="secondary"
                          type="submit">
                          {'Confirm'}
                        </Button>
                      </Col>
                    </Row>
                  )}
                </>
              )}
            </form>
          </>
        )}
      </Container>
    </CustomModal>
  );
};

function LoadingUI() {
  return <Loader size={80} />;
}
