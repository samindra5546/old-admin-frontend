import { Fragment } from 'react';
import FareDetails from './FareDetails';
import FlightDetails from './FlightDetails';
import InvoiceRegistryTable from './InvoiceRegistryTable';
import PassengerDetails from './PassengerDetails';
import TicketBookingInfo from './TicketBookingInfo';
import TicketDetailsHeader from './TicketDetailsHeader';

const TicketDetails = ({ ticket = {} }) => {
  return (
    <div className="p-2 bg-white">
      <TicketDetailsHeader text="Ticket Booking Info" />
      <TicketBookingInfo bookingInfo={ticket} />

      <TicketDetailsHeader text="Passenger Details" />
      <PassengerDetails passengers={ticket?.eTicketHistoryPassengerInfo} />

      <TicketDetailsHeader text="Flight Details" />

      <FlightDetails flights={ticket?.eTicketHistoryFlightDetails} />

      {ticket?.escalatedRemarks && (
        <p className="   text-danger">N.B: &nbsp;{ticket?.escalatedRemarks}</p>
      )}

      <TicketDetailsHeader text="Fare Details" />

      <FareDetails ticket={ticket} />

      <br />

      <Fragment>
        <TicketDetailsHeader text="Invoice Details" />

        <div className="previous-invoice-registry-table-container">
          <InvoiceRegistryTable
            allInvoices={ticket?.eTicketHistoryInvoiceRegistries}
            bookingId={ticket?.bookingId}
          />
        </div>
      </Fragment>
    </div>
  );
};

export default TicketDetails;
