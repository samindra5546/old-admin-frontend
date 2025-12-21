// NB: Do not remove commented code

import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import GenerateInvoice from './Popups/GenerateInvoice';

const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;
const TicketPaymentReversedStatus = 15;

const NotEditableStatuses = [
  TicketVoidStatus,
  TicketRefundedStatus,
  TicketPaymentReversedStatus
];

const InvoiceRegistryGenerateAction = ({
  bookingStatuses = {},
  refetchAllInvoices = console.log
}) => {
  const [modalShow, setModalShow] = useState(false);
  const { parentMenu = '' } = useParams();
  const { pathname } = useLocation();

  const actionEnabled =
    [
      'escalated-tickets',
      'failed-auto-tickets',
      'refund-requests',
      'reissue-requests',
      'all-tickets'
    ].includes(parentMenu) &&
    !NotEditableStatuses.includes(bookingStatuses?.finalStatus);

  return (
    <div className="custom-button">
      {/* NB: Please do not remove this code */}

      {/* Old  */}
      {/* {!!actionEnabled && (
      <button className="btn" onClick={() => setModalShow(true)}>
      Generate New Invoice
      </button>
      )} */}

      {/* New  */}
      {!!actionEnabled && (
        <div className="custom-button">
          <Link to={`/${pathname?.substring(1)}/generate-new-invoice`}>
            <button className="btn">Generate New Invoice</button>
          </Link>
        </div>
      )}

      {!!actionEnabled && !!modalShow && (
        <GenerateInvoice
          modalShow={modalShow}
          setModalShow={setModalShow}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
    </div>
  );
};

export default InvoiceRegistryGenerateAction;
