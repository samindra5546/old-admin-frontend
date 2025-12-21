import { Fragment } from 'react';
import AddonDetails from '../../Shared/AddonDetails';
import ContactInfo from '../../Shared/ContactInfo';
import FareDetails from '../../Shared/FareDetails';
import FlightSegmentDetails from '../../Shared/FlightSegmentDetails';
import PassengerDetails from '../../Shared/PassengerDetails';
import TicketActions from '../../Shared/TicketActions';
import TicketDetailsHeader from '../../Shared/TicketDetailsHeader';
import InvoiceRegistryTable from './InvoiceRegistryTable';
import TicketBookingInfo from './TicketBookingInfo';
import TicketRemarks from './TicketRemarks';
import TicketStatus from './TicketStatus';

const TicketDetails = ({ ticket = {}, currentTicket = false }) => {
  return (
    <div className="px-1 mx-auto bg-white">
      <TicketDetailsHeader text="Ticket Booking Info" />
      <TicketBookingInfo bookingInfo={ticket} />

      <TicketDetailsHeader text="Ticket Status" />
      <TicketStatus bookingInfo={ticket} />

      <TicketDetailsHeader text="Contact Info" />
      <ContactInfo contactInfo={ticket} />

      <TicketDetailsHeader text="Passenger Details" />
      <PassengerDetails passengers={ticket?.eTicketHistoryPassengerInfo} />

      <TicketDetailsHeader text="Flight Details" />

      <FlightSegmentDetails flights={ticket?.eTicketHistoryFlightDetails} />

      {!!currentTicket && <TicketActions ticketData={ticket} />}

      {ticket?.eTicketHistoryBookingAddons?.length > 0 && (
        <>
          <TicketDetailsHeader text="Addon Details" />
          <AddonDetails addonsData={ticket?.eTicketHistoryBookingAddons} />
        </>
      )}

      <TicketDetailsHeader text="Fare Details" />
      <FareDetails ticket={ticket} />

      <TicketRemarks type="booking" content={ticket?.bookingRemarks} />
      <TicketRemarks type="escalated" content={ticket?.escalatedRemarks} />
      <TicketRemarks type="payment" content={ticket?.paymentRemarks} />
      <TicketRemarks type="reissue" content={ticket?.reissueRemarks} />
      <TicketRemarks type="refund" content={ticket?.refundRemarks} />
      <TicketRemarks type="ticket" content={ticket?.ticketRemarks} />

      <br />

      {!currentTicket && (
        <Fragment>
          <TicketDetailsHeader text="Invoice Details" />

          <div className="previous-invoice-registry-table-container">
            <InvoiceRegistryTable
              allInvoices={ticket?.eTicketHistoryInvoiceRegistries}
              ticketBookingId={ticket?.bookingId}
            />
          </div>
        </Fragment>
      )}
    </div>
  );
};

export default TicketDetails;
