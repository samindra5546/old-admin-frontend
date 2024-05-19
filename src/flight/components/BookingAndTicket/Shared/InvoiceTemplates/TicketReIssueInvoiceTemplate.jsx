import React, { forwardRef, useMemo } from 'react';
import Barcode from 'react-barcode';
import FirstTripLogo from '../../../../../images/ticket/FirstTrip_Ticket_Logo.png';
import { prettyDateTime } from '../../../../../utilities/dateFormatter';
import BaggageAllowence from './Common/BaggageAllowence';
import ContactUser from './Common/ContactUser';
import FlightItinenary from './Common/FlightItinenary';
import NoticeForTravellers from './Common/NoticeForTravellers';
import OrderForTicketReIssue from './Common/OrderForTicketReIssue';
import PassengerInfo from './Common/PassengerInfo';
import SectionHeader from './Common/SectionHeader';

const TicketReIssueInvoiceTemplate = ({ ticketData = {} }, ref) => {
  return useMemo(
    () => (
      <div className="ticket-invoice-template-container" ref={ref}>
        <div className="row">
          <div className="col-6 d-flex flex-column justify-content-between align-items-start">
            <div className="brand-logo-container">
              <img className="w-100" src={FirstTripLogo} alt="brand-logo" />
            </div>
            <table className="mt-3">
              <tbody>
                <tr>
                  <td className="fw-bold">Booking ID</td>
                  <td className="ps-3">{ticketData?.bookingId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Document ID</td>
                  <td className="ps-3">{ticketData?.documentId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Date</td>
                  <td className="ps-3">
                    {prettyDateTime(ticketData?.bookingDate, true, true)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="col-6 d-flex flex-column justify-content-between align-items-end">
            <a href="http://www.firsttrip.com" target="_blank" rel="noreferrer">
              www.firsttrip.com
            </a>
            <div className="airline-pnr-container d-flex align-items-end">
              <h6 className="fw-bold">PNR</h6>
              <Barcode
                value={ticketData?.pnr ?? 'N/A'}
                height={35}
                width={1}
                marginRight={-1}
                fontOptions="bold"
              />
            </div>
            <h3 className="fw-bold text-accent">Flights</h3>
          </div>
        </div>

        {/* Passenger Info */}
        {!!ticketData?.passengerInfos?.length && (
          <div className="break-avoid">
            <SectionHeader headerText="Passenger Info" />
            <PassengerInfo passengerList={ticketData?.passengerInfos} />
          </div>
        )}

        {/* B2C User contact */}
        {!!ticketData?.contact?.email && (
          <div className="break-avoid">
            <SectionHeader headerText="Contact" />
            <ContactUser contactUser={ticketData?.contact} />
          </div>
        )}

        {/* Flight Itinenary */}
        <div className="break-avoid">
          <SectionHeader headerText="Itinenary" />
          {/* Departing */}
          {!!ticketData?.itinerary?.depatureAirportCode && (
            <FlightItinenary
              segmentName="Departing"
              segmentRoute={ticketData?.itinerary?.depatureAirportCode}
              segmentDuration={ticketData?.itinerary?.depatureTravelTime}
              flightList={ticketData?.itinerary?.depatureSegments}
            />
          )}

          {/* Returning */}
          {!!ticketData?.itinerary?.returnAirportCode && (
            <div className="mt-4">
              <FlightItinenary
                segmentName="Returning"
                segmentRoute={ticketData?.itinerary?.returnAirportCode}
                segmentDuration={ticketData?.itinerary?.returnTravelTime}
                flightList={ticketData?.itinerary?.returnSegments}
              />
            </div>
          )}
        </div>

        {/* Baggage Allowence */}
        {!!ticketData?.itinerary && (
          <BaggageAllowence flightSegmentData={ticketData?.itinerary} />
        )}

        {/* Document Details */}
        {/* {ticketData?.documentDetail && (
          <div className="break-avoid">
            <SectionHeader headerText="Document Details" />
            <DocumentDetails flightList={ticketData?.documentDetail} />
          </div>
        )} */}

        {/* Order Details */}
        <div className="break-avoid">
          <SectionHeader headerText="Order Details" />
          <OrderForTicketReIssue
            orderDetails={ticketData?.orderDetails}
            isPaid={ticketData?.isPaid}
            paymentMode={ticketData?.paymentMode}
          />
        </div>

        {/* Notice For Travellers */}
        <NoticeForTravellers />
      </div>
    ),
    [ticketData]
  );
};

export default forwardRef(TicketReIssueInvoiceTemplate);
