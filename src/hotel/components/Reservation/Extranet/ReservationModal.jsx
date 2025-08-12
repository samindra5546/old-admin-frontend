import { Button, Col, Container, Row } from 'react-bootstrap';
import { useHotelPatch } from '../../../api/hotelQueryClient';
import useHookForm from '../../../../shared/hooks/useHookForm';
import CustomModal from '../../../../shared/components/CustomModal';
import { CustomInput } from '../../../../shared/hook-form-components';
import { yupResolver } from '@hookform/resolvers/yup';
import { hotelReferenceSchema } from './ReservationValidation';
import { PurchaseValidation } from './PurchaseValidation';
import { HotelBookingPreviewTitle } from '../booking-preview/HotelBookingPreviewTitle';
import { HotelBookingInfo } from '../booking-preview/HotelBookingInfo';
import { useGetQuery, usePostMutation } from '../../../../shared/api/Mutations';
import Swal from 'sweetalert2';
import { FilePreviewItem } from '../../../../shared/components/custom-uploader/custom-file-uploader/FilePreviewItem';
import { useState } from 'react';
import { CustomTable } from '../../../../shared/components/table/CustomTable';
import { createColumnHelper } from '@tanstack/react-table';
import FormLabel from '../../../../shared/components/FormLabel';
import CustomFileUploader from '../../../../shared/components/custom-uploader/custom-file-uploader/CustomFileUploader';
import { HOTEL_PAYMENT_STATUS } from '../../../constants/constants';

export const ReservationModal = ({
  showModal,
  handleCloseModal,
  editData,
  setShowModal,
  editDataId,
  fetchSearchResults,
  reservationDetailsData = null,
  setSelectedReservationId
}) => {
  const [purchaseAmount, setPurchaseAmount] = useState(
    reservationDetailsData?.amount || null
  );
  const [showPreview, setShowPreview] = useState(false);

  // fetch reservation details
  const {
    data: reservationSettlementPreviewData,
    isFetching: isReservationSettlementPreviewDataFetching
  } = useGetQuery(
    ['reservationSettlementPreviewData'],
    `/supplierSettlement/previewBeforeSubmission?bookingId=${editDataId}&amount=${purchaseAmount}`,
    {
      enabled: !!purchaseAmount,
      onSuccess: () => {
        setShowPreview(true);
      }
    }
  );

  const { mutate: PutBookingMutation, isLoading: isUpdatingBooking } =
    useHotelPatch(`/bookings/${editDataId}`, {
      onSuccess: () => {
        fetchSearchResults();
        setShowModal(false);
      }
    });

  const {
    mutate: reservationSettlementMutation,
    isLoading: isUpdatingReservation
  } = usePostMutation('/supplierSettlement/create', {
    Content: 'multipart/form-data',
    onSuccess: (data) => {
      setSelectedReservationId(data?.data?.bookingId);
    }
  });

  const { handleSubmit: handleSubmitReference, control: controlReference } =
    useHookForm({
      resolver: yupResolver(hotelReferenceSchema)
    });

  const { handleSubmit: handleSubmitPurchase, control: controlPurchase } =
    useHookForm({
      resolver: yupResolver(PurchaseValidation)
    });

  const fileToBase64 = (file) => {
    if (!file || !(file instanceof File)) return Promise.resolve(null);

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const onSubmitReference = (formData) => {
    const payload = {
      hotelReference: formData?.hotelReference
    };
    PutBookingMutation(payload);
  };

  const onSubmitReservation = async (data) => {
    setSelectedReservationId(null);

    if (!showPreview) {
      // first submission - show preview
      setPurchaseAmount(parseInt(data.purchaseAmount));
      setShowPreview(true);
      return;
    }

    // second submission - proceed with actual submission
    try {
      const base64File = await fileToBase64(data?.file);
      const formData = new FormData();
      formData.append('amount', parseInt(data.purchaseAmount));
      formData.append('document', base64File);
      formData.append('bookingId', editDataId);

      // confirmation dialog
      Swal.fire({
        title: 'Are you sure?',
        text: 'You want to submit this purchase information',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, proceed'
      }).then((result) => {
        if (result.isConfirmed) {
          reservationSettlementMutation(formData);
        }
      });
    } catch (error) {
      console.error('Error converting file to Base64:', error);
    }
  };

  const bookingInfo = {
    bookingNumber: editData?.bookingNumber,
    bookingDate: editData?.bookingDate,
    bookingStatus: editData?.bookingStatus,
    totalAmount: editData?.totalPaid
  };

  const isPaidBooking =
    editData?.paymentStatus === HOTEL_PAYMENT_STATUS.SUCCESS;

  const columnHelper = createColumnHelper();

  // columns for settlement preview table
  const previewColumns = [
    columnHelper.accessor('particularName', {
      header: () => <span>Name</span>,
      cell: (props) => <span>{props.getValue()}</span>
    }),
    columnHelper.accessor('amount', {
      header: () => <span>Debit</span>,
      cell: (props) => (
        <div className="text-right">
          {props.row.original.transactionType === 'DEBIT'
            ? props.getValue()?.toFixed(2)
            : '-'}
        </div>
      )
    }),
    columnHelper.accessor('amount', {
      header: () => <span>Credit</span>,
      cell: (props) => (
        <div className="text-right">
          {props.row.original.transactionType === 'CREDIT'
            ? props.getValue()?.toFixed(2)
            : '-'}
        </div>
      )
    })
  ];

  return (
    <CustomModal
      title="Update"
      showModal={showModal}
      onClose={handleCloseModal}>
      <Container fluid>
        {/* booking info preview - only show for paid status */}
        {isPaidBooking && (
          <div className="booking-info-list mb-4">
            <div className="booking-info-item">
              <HotelBookingPreviewTitle>Booking Info</HotelBookingPreviewTitle>
              <HotelBookingInfo bookingInfo={bookingInfo} isUpdateMode={true} />
            </div>
          </div>
        )}

        {/* first form - hotel reference */}
        <form
          className="form-validation mb-4"
          onSubmit={handleSubmitReference(onSubmitReference)}>
          <Row className="mb-4">
            <h4 className="border-bottom">Reference Information</h4>
            <div className="form-group mb-3 row">
              <div className="col-lg-4">
                <FormLabel title="Hotel Reference" required={true} />
              </div>
              <div className="col-lg-6">
                <CustomInput
                  name="hotelReference"
                  control={controlReference}
                  inlineLabel={false}
                  hideLabel
                  isRequired
                  placeholder="Write Hotel Reference"
                  defaultValue={editData?.hotelReference}
                />
              </div>
            </div>
          </Row>

          <Row className="mt-4">
            <Col className="d-flex justify-content-end gap-4">
              <Button
                disabled={isUpdatingBooking}
                variant="secondary"
                type="submit">
                Update Reference
              </Button>
            </Col>
          </Row>
        </form>

        {/* second form - purchase information - only show for paid status */}
        {isPaidBooking && (
          <form
            className="form-validation"
            onSubmit={handleSubmitPurchase(onSubmitReservation)}>
            <h4 className="border-bottom">Purchase Information</h4>
            <div className="form-group mb-3 row">
              <div className="col-lg-4">
                <FormLabel title="Purchase Amount" required={true} />
              </div>
              <div className="col-lg-6">
                {!reservationDetailsData ||
                reservationDetailsData.code === 'RESERVATION_NOT_FOUND' ? (
                  <CustomInput
                    name="purchaseAmount"
                    type="number"
                    isNumberLeftAlign
                    control={controlPurchase}
                    inlineLabel={false}
                    hideLabel
                    placeholder="Write Purchase Amount"
                    defaultValue={editData?.purchaseAmount}
                  />
                ) : (
                  <div className="form-control-plaintext">
                    {reservationDetailsData.amount}
                  </div>
                )}
              </div>
            </div>
            <div className="form-group mb-3 row">
              <div className="col-lg-4">
                <FormLabel title="Purchase Document" required={true} />
              </div>
              <div className="col-lg-6">
                {!reservationDetailsData ||
                reservationDetailsData.code === 'RESERVATION_NOT_FOUND' ? (
                  <CustomFileUploader.Single
                    control={controlPurchase}
                    name="file"
                    btnText="Browse"
                    acceptedFileTypes={{
                      'image/*': [],
                      'application/pdf': []
                    }}
                    placeholder="Drop your file here or click to browse"
                  />
                ) : (
                  <div className="form-control-plaintext">
                    <FilePreviewItem
                      value={reservationDetailsData?.documentPath}
                      onDelete={() => {}}
                      isPreview={true}
                    />
                  </div>
                )}
              </div>
            </div>

            {showPreview && (
              <div className="mt-4">
                <h4 className="border-bottom">Settlement Preview</h4>
                <CustomTable
                  columns={previewColumns}
                  data={reservationSettlementPreviewData || []}
                  isLoading={isReservationSettlementPreviewDataFetching}
                  isHideSearch={true}
                  isHidePagination={true}
                />
              </div>
            )}

            <Row className="mt-4">
              <Col className="d-flex justify-content-end gap-4">
                {(!reservationDetailsData ||
                  reservationDetailsData.code === 'RESERVATION_NOT_FOUND') && (
                  <Button
                    disabled={isUpdatingReservation}
                    variant="secondary"
                    type="submit">
                    {showPreview ? 'Confirm' : 'Save Purchase'}
                  </Button>
                )}
              </Col>
            </Row>
          </form>
        )}
      </Container>
    </CustomModal>
  );
};
