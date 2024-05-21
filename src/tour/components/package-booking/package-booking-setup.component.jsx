import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import TourPageTitle from '../common/TourPageTitle';
import { BookingFormBody } from './booking-form-body.component';
import { BookingFormHead } from './booking-form-head.component';
import { BookingPayment } from './booking-payment.component';

export const PackageBookingSetup = () => {
  const { state, key } = useLocation();
  const inquiryId = state?.inquiryId;
  const bookingId = state?.bookingId;
  

  return (
    <BookingForm
      key={key}
      inquiryId={inquiryId}
      bookingId={bookingId}
  
    />
  );
};

const BookingForm = ({ inquiryId, bookingId }) => {
  const [activeTab, setActiveTab] = useState('setup');
  const [fetchedFormData, setFetchedFormData] = useState({});

  const [selectedBooking, setSelectedBooking] = useState();
  const [selectedPackage, setSelectedPackage] = useState(); // value from api response, or from booking form input

  return (
    <div>
      <TourPageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <BookingFormHead
        inquiryId={inquiryId}
        bookingId={bookingId}
        selectedPackage={selectedPackage}
        setSelectedPackage={setSelectedPackage}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setFetchedFormData={setFetchedFormData}
        setSelectedBooking={setSelectedBooking}
      />

      {activeTab === 'setup' ? (
        <BookingFormBody
          inquiryId={inquiryId}
          bookingId={bookingId}
          setSelectedPackage={setSelectedPackage}
          fetchedFormData={fetchedFormData}
    
        />
      ) : (
        <BookingPayment
          bookingInfo={selectedBooking}
          selectedPackage={selectedPackage}
        />
      )}
    </div>
  );
};

