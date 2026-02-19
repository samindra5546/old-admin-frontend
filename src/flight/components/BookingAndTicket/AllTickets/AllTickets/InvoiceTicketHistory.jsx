import { Tab, Tabs } from 'react-bootstrap';
import TicketDetails from './TicketDetails';
import TicketHistoryTreeView from './TicketHistoryTreeView';

const InvoiceTicketHistory = ({
  bookingId = '',
  invoiceTicketData = {},
  refetchAllData
}) => {
  const orderedTicketHistory = invoiceTicketData?.allTicketsHistory?.toSorted(
    (a, b) => a.ticketSlNo - b.ticketSlNo
  );

  return (
    <Tabs
      defaultActiveKey={1}
      id="uncontrolled-tab-example"
      className="mb-3 custom-tab">
      {orderedTicketHistory?.length > 1 && (
        <Tab title={'Ticket History'} eventKey={0}>
          <TicketHistoryTreeView
            bookingTree={invoiceTicketData?.bookingHistoryTree}
            bookingId={bookingId}
          />
        </Tab>
      )}
      {orderedTicketHistory
        ?.map((ticket, idx) => {
          return (
            <Tab key={idx + 1} eventKey={idx + 1} title={ticket?.ticketName}>
              <TicketDetails
                ticket={ticket}
                currentTicket={idx === 0}
                refetchAllData={refetchAllData}
              />
            </Tab>
          );
        })
        .reverse()}
    </Tabs>
  );
};

export default InvoiceTicketHistory;
