import React, { forwardRef } from 'react';
import ContactUser from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/ContactUser';
import NoticeForGroupFareNGreetTravellers from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/NoticeForGroupFareNGreetTravellers';
import SectionHeader from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/SectionHeader';
import FirstTripLogoRed from '../../../../images/logo/firsttrip-red-logo.svg';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import OrderDetailsForMeetNGreet from './../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/OrderDetailsForMeetNGreet';

const noticeData = [
  {
    id: 1,
    title: 'Service Availability',
    contents: [
      'Meet and greet services are available at selected airports. Please check availability at your destination before booking.'
    ]
  },
  {
    id: 2,
    title: 'Service Details',
    contents: [
      'This service includes assistance with baggage, expedited check-in, and other personalized services as specified in your booking confirmation.'
    ]
  },
  {
    id: 3,
    title: 'Booking Changes',
    contents: [
      'Changes to meet and greet bookings must be made at least 48 hours before the scheduled service time. Late changes may not be accommodated and are subject to availability.',
      'Any service or carriage provided is subject to the terms and conditions specified by FirstTrip and the respective service providers. Any deviation from these terms and conditions releases FirstTrip from liability.'
    ]
  }
];

const GreetingsBookingInvoicePreview = ({ invoiceData = {} }, ref) => {
  const {
    customerName,
    userId,
    email,
    phone,
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
    bookingCode,
    bookingDate,
    destinationCityName,
    airportCode,
    flightNumber,
    flightDate,
    numberOfTravelers,
    paymentStatus
  } = invoiceData ?? {};

  const customerList = {
    name: customerName,
    userId,
    email,
    contactNumber: phone
  };

  const orderDetailsData = {
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
    destinationCityName,
    airportCode,
    flightNumber,
    flightDate,
    numberOfTravelers,
    paymentStatus
  };

  return (
    <div
      className="ticket-invoice-template-container w-100 py-3 px-5 pb-5"
      ref={ref}>
      {/* page title section */}
      <div className="row">
        <div className="col-6 d-flex flex-column justify-content-between align-items-start">
          <div className="brand-logo-container">
            <img className="w-100" src={FirstTripLogoRed} alt="brand-logo" />
          </div>
          <table className="mt-3">
            <thead>
              <tr>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-w600">Booking ID</td>
                <td className="ps-3">{bookingCode || 'N/A'}</td>
              </tr>
              <tr>
                <td className="font-w600">Date</td>
                <td className="ps-3">
                  {prettyDateTime(bookingDate, true, true)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="col-6 d-flex flex-column justify-content-between align-items-end">
          <a href="https://www.firsttrip.com" target="_blank" rel="noreferrer">
            www.firsttrip.com
          </a>
          <h3 className="font-w600 text-accent">Meet and Greet</h3>
        </div>
      </div>

      {/* customer-details */}
      <div className="break-avoid">
        <SectionHeader headerText="Customer Details" />
        <ContactUser contactUser={customerList} />
      </div>

      {/* order-details */}
      <div className="break-avoid">
        <SectionHeader headerText="Order Details" />
        <OrderDetailsForMeetNGreet orderDetailsData={orderDetailsData} />
      </div>

      {/* Notice For Travellers */}
      <NoticeForGroupFareNGreetTravellers noticeData={noticeData} />
    </div>
  );
};

export default forwardRef(GreetingsBookingInvoicePreview);
