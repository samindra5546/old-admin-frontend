import React, { forwardRef } from 'react';
import ContactUser from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/ContactUser';
import FlightDetailsForGroupFare from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/FlightDetailsForGroupFare';
import NoticeForGroupFareNGreetTravellers from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/NoticeForGroupFareNGreetTravellers';
import OrderDetailsForGroupFare from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/OrderDetailsForGroupFare';
import SectionHeader from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/SectionHeader';
import FirstTripLogoRed from '../../../../images/logo/firsttrip-red-logo.svg';
import { prettyDateTime } from '../../../../utilities/dateFormatter';

const noticeData = [
  {
    id: 1,
    title: 'Booking Conditions',
    contents: [
      'Group fare bookings require a minimum number of passengers as specified by the airline. Terms and conditions for group fare bookings may vary by carrier.'
    ]
  },
  {
    id: 2,
    title: 'Payment Terms',
    contents: [
      "A deposit is required at the time of booking, with the balance due as per the airline's group fare policy. Payments must be made within the specified timelines to avoid booking cancellations."
    ]
  },
  {
    id: 3,
    title: 'Changes and Cancellations',
    contents: [
      'Group fare bookings require a minimum number of passengers as specified by the airline. Terms and conditions for group fare bookings may vary by carrier.'
    ]
  },
  {
    id: 4,
    title: 'Booking Conditions',
    contents: [
      'Changes to group fare bookings are subject to availability and may incur additional charges. Cancellation policies vary by airline and may involve penalties.',
      'Any service or carriage provided is subject to the terms and conditions specified by FirstTrip and the respective service providers. Any deviation from these terms and conditions releases FirstTrip from liability.'
    ]
  }
];

const GroupFareBookingInvoicePreview = ({ invoiceData = {} }, ref) => {
  const {
    customerName,
    userId,
    email,
    phone,
    bookingCode,
    bookingDate,
    originAirportCode,
    originAirportName,
    originCityName,
    destinationAirportCode,
    destinationAirportName,
    destinationCityName,
    tripTypeName,
    journeyDate,
    returnDate,
    serviceDescription,
    bookingClassDetails,
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
    paymentStatus
  } = invoiceData ?? {};

  const customerList = {
    name: customerName,
    userId,
    email,
    contactNumber: phone
  };

  const flightData = {
    bookingCode,
    originAirportCode,
    originAirportName,
    originCityName,
    destinationAirportCode,
    destinationAirportName,
    destinationCityName,
    tripTypeName,
    journeyDate,
    returnDate,
    serviceDescription,
    bookingClassDetails
  };

  const orderDetailsData = {
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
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
          <h3 className="font-w600 text-accent">Group Fare Request</h3>
        </div>
      </div>

      {/* customer-details */}
      <div className="break-avoid">
        <SectionHeader headerText="Customer Details" />
        <ContactUser contactUser={customerList} />
      </div>

      {/* flight-details */}
      <div className="break-avoid">
        <SectionHeader headerText="Flight Details" />
        <FlightDetailsForGroupFare flightData={flightData} />
      </div>

      {/* order-details */}
      <div className="break-avoid">
        <SectionHeader headerText="Order Details" />
        <OrderDetailsForGroupFare orderDetailsData={orderDetailsData} />
      </div>

      {/* Notice For Travellers */}
      <NoticeForGroupFareNGreetTravellers noticeData={noticeData} />
    </div>
  );
};

export default forwardRef(GroupFareBookingInvoicePreview);
