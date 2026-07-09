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
import AncillaryStatusUpdateModal from './Popups/AncillaryStatusUpdateModal';

const TicketDetails = ({
  ticket = {},
  currentTicket = false,
  refetchAllData
}) => {
  const [show, setShow] = useState(false);
  const [showAncillaryStatusUpdate, setShowAncillaryStatusUpdate] =
    useState(false);
  const { parentMenu } = useParams();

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

      {/* addons details table */}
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

      {/* ancillary details table */}
      {ticket?.eTicketHistoryBookingAncillary?.length > 0 && (
        <div>
          <div className="d-flex justify-content-between">
            <TicketDetailsHeader text="Ancillary Details" />
            {/* commented this for now as per the new design, we will show this in a separate section */}
            {/* {ticket?.eTicketHistoryBookingAncillary?.some(
              (ancillary) =>
                ancillary?.ancillaries?.some(
                  (a) =>
                    a?.isEditable &&
                    a?.ancillaryServiceCoverageTypeId === 17 &&
                    a?.status !== 5
                ) && parentMenu === 'all-tickets'
            ) &&
              ticket?.refundStatus !== 8 && (
                <button
                  className="btn btn-primary btn-sm px-2"
                  onClick={() => setShowAncillaryStatusUpdate(true)}>
                  Status Update
                </button>
              )} */}
          </div>
          <AncillaryDetails
            ancillaryData={ticket?.eTicketHistoryBookingAncillary}
          />
        </div>
      )}
      <>
        {showAncillaryStatusUpdate && (
          <AncillaryStatusUpdateModal
            open={showAncillaryStatusUpdate}
            ancillaryData={ticket?.eTicketHistoryBookingAncillary}
            handleClose={() => setShowAncillaryStatusUpdate(false)}
            refetchAllData={refetchAllData}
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
