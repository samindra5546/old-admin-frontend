import { forwardRef, useMemo } from 'react';
import Barcode from 'react-barcode';
import logo from '../../../../../images/logo/logo.svg';
import { invoiceDateFormatter } from '../../../../../utilities/dateFormatter';
import AddOns from './Common/AddOns';
import BaggageAllowence from './Common/BaggageAllowence';
import ContactUser from './Common/ContactUser';
import FlightItinenary from './Common/FlightItinenary';
import NoticeForTravellers from './Common/NoticeForTravellers';
import OrderForTicketIssue from './Common/OrderForTicketIssue';
import PassengerInfo from './Common/PassengerInfo';
import SectionHeader from './Common/SectionHeader';

const TicketIssueInvoiceTemplate = ({ ticketData = {} }, ref) => {
  return useMemo(
    () => (
      <div className="ticket-invoice-template-container" ref={ref}>
        <div className="row">
          <div className="col-6 d-flex flex-column align-items-start">
            <div className="brand-logo-container">
              <img height={80} width={180} src={logo} alt="brand-logo" />
            </div>
            <table className="mt-3">
              <thead className="d-none">
                <tr>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td className="font-w600">Booking ID</td>
                  <td className="ps-3">{ticketData?.bookingId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="font-w600">Document ID</td>
                  <td className="ps-3">{ticketData?.documentId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="font-w600">Date</td>
                  <td className="ps-3">
                    {invoiceDateFormatter(ticketData?.bookingDate)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="col-6 d-flex flex-column justify-content-between align-items-end">
            <a href="http://www.firsttrip.com" target="_blank" rel="noreferrer">
              www.firsttrip.com
            </a>

            <div className="airline-pnr-container d-flex-col align-items-end">
              <Barcode
                textAlign="right"
                value={ticketData?.pnr ?? 'N/A'}
                height={40}
                width={1.5}
                fontOptions="bold"
                fontSize={26}
                marginRight={-1}
                displayValue={false}
              />

              <div className="d-flex justify-content-end align-items-center gap-2">
                <h6 className="fw-normal mb-0">PNR</h6>
                <h3 className="text-black mb-0">{ticketData?.pnr ?? 'N/A'}</h3>
              </div>
            </div>
            <h3 className="font-w600 text-accent">Flights</h3>
          </div>
        </div>
        {/* Passenger Info */}
        {!!ticketData?.passengerInfos?.length && (
          <div className="break-avoid mt-n3">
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

        {/* Flight Itinerary */}
        <div className="break-avoid">
          <SectionHeader headerText="Itinerary" />
        </div>

        <div className="break-avoid">
          {ticketData?.itineraries?.map((item, idx) => {
            return (
              !!item?.itinerarySegmentName &&
              !!item?.itinerarySegments?.length && (
                <div
                  key={item?.itinerarySegmentName}
                  className={idx !== 0 ? 'mt-4' : ''}>
                  <FlightItinenary
                    segmentName={item?.itinerarySegmentName}
                    departureAirportCode={item?.departureAirportCode}
                    arrivalAirportCode={item?.arrivalAirportCode}
                    segmentDuration={item?.totalTravelTime}
                    flightList={item?.itinerarySegments}
                  />
                </div>
              )
            );
          })}
        </div>

        {/* Baggage Allowance */}
        {!!ticketData?.itineraries?.length && (
          <BaggageAllowence flightSegmentData={ticketData?.itineraries} />
        )}

        {/* Add-ons section */}
        {!!ticketData?.bookingAddOns?.length && (
          <div className="break-avoid">
            <SectionHeader headerText="Add On's" />
            <AddOns addOnsInfo={ticketData?.bookingAddOns} />
          </div>
        )}

        {/* Order Details */}
        <div className="break-avoid">
          <SectionHeader headerText="Order Details" />
          <OrderForTicketIssue
            orderDetailsInfo={ticketData?.baseOrderDetails}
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

export default forwardRef(TicketIssueInvoiceTemplate);
