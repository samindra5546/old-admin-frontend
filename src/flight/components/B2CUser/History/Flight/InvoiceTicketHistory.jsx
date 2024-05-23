import { Tab, Tabs } from 'react-bootstrap';
import TicketHistoryTreeView from './TicketHistoryTreeView';
import TicketDetails from './TicketDetails';

const InvoiceTicketHistory = ({ bookingId = '', ticketHistory = [] }) => {
  const orderedTicketHistory = ticketHistory.sort(
    (a, b) => b.ticketSlNo - a.ticketSlNo
  );

  return (
    <Tabs
      defaultActiveKey={1}
      id="uncontrolled-tab-example"
      className="mb-3 custom-tab">
      {orderedTicketHistory.length > 1 && (
        <Tab title={'Ticket History'} eventKey={0}>
          <TicketHistoryTreeView bookingId={bookingId} />
        </Tab>
      )}
      {orderedTicketHistory
        ?.map((ticket, idx) => {
          return (
            <Tab key={idx} eventKey={idx + 1} title={ticket?.ticketName}>
              <TicketDetails ticket={ticket} currentTicket={idx === 0} />
            </Tab>
          );
        })
        .reverse()}
    </Tabs>
  );
};

export default InvoiceTicketHistory;
