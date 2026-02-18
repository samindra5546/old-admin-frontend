import { Fragment, useState } from 'react';
import AddonDetails from '../../Shared/AddonDetails';
import ContactInfo from '../../Shared/ContactInfo';
import FareDetails from '../../Shared/FareDetails';
import FlightSegmentDetails from '../../Shared/FlightSegmentDetails';
import PassengerDetails from '../../Shared/PassengerDetails';
import TicketActions from '../../Shared/TicketActions';
import TicketDetailsHeader from '../../Shared/TicketDetailsHeader';
import InvoiceRegistryTable from './InvoiceRegistryTable';
import AddOnsStatusUpdateModal from './Popups/AddOnsStatusUpdateModal';
import TicketBookingInfo from './TicketBookingInfo';
import TicketRemarks from './TicketRemarks';
import TicketStatus from './TicketStatus';

const TicketDetails = ({ ticket = {}, currentTicket = false }) => {
  const [show, setShow] = useState(false);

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
        <div>
          <div className="d-flex justify-content-between">
            <TicketDetailsHeader text="Addon Details" />
            <button
              className="btn btn-primary btn-sm px-2"
              onClick={() => setShow(true)}>
              Status Update
            </button>
          </div>
          <AddonDetails addonsData={ticket?.eTicketHistoryBookingAddons} />
        </div>
      )}
      <>
        {show && (
          <AddOnsStatusUpdateModal
            open={show}
            addonsData={ticket?.eTicketHistoryBookingAddons}
            handleClose={() => setShow(false)}
          />
        )}
      </>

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
