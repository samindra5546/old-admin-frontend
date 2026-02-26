import { Fragment, useState } from 'react';
import { useParams } from 'react-router-dom';
import AddonDetails from '../../Shared/AddonDetails';
import AncillaryDetails from '../../Shared/AncillaryDetails';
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

const TicketDetails = ({
  ticket = {},
  currentTicket = false,
  refetchAllData
}) => {
  const [show, setShow] = useState(false);
  const { parentMenu } = useParams();
  console.log(ticket);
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
            {ticket?.eTicketHistoryBookingAddons?.some(
              (addon) =>
                addon?.addons?.some((a) => a?.isEditable) &&
                parentMenu === 'all-tickets'
            ) &&
              ticket?.refundStatus !== 8 && (
                <button
                  className="btn btn-primary btn-sm px-2"
                  onClick={() => setShow(true)}>
                  Status Update
                </button>
              )}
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
            refetchAllData={refetchAllData}
          />
        )}
      </>
      {ticket?.eTicketHistoryBookingAncillary?.length > 0 && (
        <>
          <TicketDetailsHeader text="Ancillary Details" />
          <AncillaryDetails
            ancillaryData={ticket?.eTicketHistoryBookingAncillary}
          />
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
