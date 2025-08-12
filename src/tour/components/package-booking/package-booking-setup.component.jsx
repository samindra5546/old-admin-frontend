import { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import { SupplierSettlement } from '../common/supplier-settlement/supplier-settlement.component';
import { BookingFormBody } from './booking-form-body.component';
import { BookingFormHead } from './booking-form-head.component';
import { BookingPayment } from './booking-payment.component';

export const PackageBookingSetup = () => {
  const { state, key } = useLocation();
  const inquiryId = state?.inquiryId;
  const bookingId = state?.bookingId;
  const listPath = state?.path;

  return (
    <BookingForm
      key={key}
      inquiryId={inquiryId}
      bookingId={bookingId}
      listPath={listPath}
    />
  );
};

const BookingForm = ({ inquiryId, bookingId, listPath }) => {
  const [fetchedFormData, setFetchedFormData] = useState();

  const [selectedBooking, setSelectedBooking] = useState();
  const [selectedPackage, setSelectedPackage] = useState(); // value from api response, or from booking form input
  return (
    <div>
      <PageTitle motherMenu="Holiday Package" activeMenu="Package Booking" />

      <BookingFormHead
        inquiryId={inquiryId}
        bookingId={bookingId}
        setSelectedPackage={setSelectedPackage}
        setFetchedFormData={setFetchedFormData}
        setSelectedBooking={setSelectedBooking}
      />

      {inquiryId || bookingId ? (
        <div>
          <Tabs defaultActiveKey="setup" className="custom-tab border-0 ps-2">
            <Tab title="Booking" eventKey="setup">
              <BookingFormBody
                inquiryId={inquiryId}
                bookingId={bookingId}
                setSelectedPackage={setSelectedPackage}
                fetchedFormData={fetchedFormData}
                listPath={listPath}
              />
            </Tab>

            <Tab
              title="Payment Registry & History"
              eventKey="payment"
              disabled={!bookingId || !selectedPackage?.id}
              mountOnEnter>
              <BookingPayment
                bookingInfo={selectedBooking}
                selectedPackage={selectedPackage}
              />
            </Tab>
            <Tab
              title="Supplier Settlement"
              eventKey="settlement"
              disabled={fetchedFormData?.totalDue > 0}
              mountOnEnter>
              <SupplierSettlement
                bookingId={bookingId}
                bookingNumber={fetchedFormData?.bookingNumber}
                bookingDate={fetchedFormData?.bookingDate}
                bookingStatus={fetchedFormData?.bookingStatus}
                paymentStatus={fetchedFormData?.paymentStatus}
                totalAmount={fetchedFormData?.packageNetPrice}
              />
            </Tab>
          </Tabs>
        </div>
      ) : (
        <div className="card alert alert-warning" role="alert">
          <p className="m-0">
            Provide <strong>Inquiry ID or Booking ID</strong> to create new booking or update existing one
          </p>
        </div>
      )}
    </div>
  );
};

