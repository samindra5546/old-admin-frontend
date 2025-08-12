import { Table } from 'react-bootstrap';
import CustomerInfo from '../Components/CustomerInfo';
import HeaderInfo from '../Components/HeaderInfo';
import InvoiceTitleHeader from '../Components/InvoiceTitleHeader';

const RefundCreditNote = ({ invoiceData = {} }) => {
  return (
    <div className="py-3 ticket-invoice-container px-3">
      <HeaderInfo reportName="Invoice" invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Customer Info" />

      <CustomerInfo invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Cost Components" />

      <div className="mt-3 ticket-card-container">
        <div className="row custom-ticket-table">
          <div className="col-4 p-0 pe-2 border-right-dashed top-semicircle-border bottom-semicircle-border">
            <Table borderless>
              <thead>
                <tr>
                  <th>
                    <b>Item:</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  'Original Ticket Price',
                  'Refund Penalty',
                  'Firsttrip Service Charge',
                  'Others Charge'
                ].map((item) => (
                  <tr key={item}>
                    <td>
                      <p className="mb-0">{item}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          <div className="col-8 p-0 ps-2">
            <Table borderless>
              <thead>
                <tr>
                  <th>
                    <b>Item Description</b>
                  </th>
                  <th className="text-end">
                    <b>Total (৳)</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <p className="mb-0">
                      <strong className="me-2">Booking ID: </strong>{' '}
                      {invoiceData?.bookingCode}
                    </p>
                  </td>
                  <td className="text-end">
                    <p className="mb-0">
                      {invoiceData?.originalTicketPrice?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end">
                    <p className="mb-0">
                      {invoiceData?.airlineCharge?.toLocaleString('en-IN') ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="text-end">
                    <p className="mb-0">
                      {invoiceData?.serviceCharge?.toLocaleString('en-IN') ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td>{invoiceData?.remarks}</td>
                  <td className="text-end">
                    <p className="mb-0">
                      {invoiceData?.otherCharge?.toLocaleString('en-IN') ?? 0}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td className="table-cell-header">
                    <div className="d-flex justify-content-between">
                      <p className="m-0">
                        <b>Grand Total</b>
                      </p>
                      <p className="m-0">
                        <strong>
                          {invoiceData?.ammount?.toLocaleString('en-IN') ?? 0}
                        </strong>
                      </p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
        </div>
      </div>

      <div className="invoice-footer-note">
        <p>
          * For Refund Policy, please visit{' '}
          <a
            href="https://www.firsttrip.com/refund-policy"
            target="_blank"
            rel="noreferrer">
            https://www.firsttrip.com/refund-policy
          </a>
        </p>
      </div>
    </div>
  );
};

export default RefundCreditNote;
