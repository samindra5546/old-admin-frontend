import React from 'react';
import { Table } from 'react-bootstrap';
import HeaderInfo from '../../../../flight/components/Common/ReportTemplates/Components/HeaderInfo';
import InvoiceTitleHeader from '../../../../flight/components/Common/ReportTemplates/Components/InvoiceTitleHeader';
import InvoiceCustomerInfo from './InvoicePreviewFragments/InvoiceCustomerInfo';

const GroupFareBookingInvoicePreview = ({ invoiceData = {} }) => {
  return (
    <div className="py-3 ticket-invoice-container px-3">
      <HeaderInfo invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Customer Info" />

      <InvoiceCustomerInfo invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Cost Components" />

      <div className="mt-3 ticket-card-container">
        <div className="row custom-ticket-table">
          <div className="col-md-4 p-0 pe-3 border-right-dashed top-semicircle-border bottom-semicircle-border">
            <Table borderless>
              <thead>
                <tr>
                  <th>
                    <b>Item:</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Group Fare</td>
                </tr>
              </tbody>
            </Table>
          </div>

          <div className="col-md-8 p-0 ps-3">
            <Table borderless>
              <thead>
                <tr>
                  <th>
                    <b>Item Description</b>
                  </th>
                  <th className="text-end">
                    <b>Amount (৳)</b>
                  </th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>
                    <p className="m-0 mb-1">
                      <strong>Request ID:</strong> INVFLA2307070068
                    </p>
                    <p className="m-0 mb-1">
                      <strong>From: </strong>
                      From Airport
                    </p>
                    <p className="m-0 mb-1">
                      <strong>To: </strong> To Airport
                    </p>
                    <p className="m-0 mb-1">
                      <strong>Journey Date: </strong> Some Date
                    </p>
                    <p className="m-0 mb-1">
                      <strong>Number of Passenger: </strong> 12
                    </p>
                  </td>
                  <td>
                    <p className="m-0 text-end">
                      {'110000'.toLocaleString('en-IN') ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td></td>
                  <td className="table-cell-header d-flex justify-content-between">
                    <p className="m-0">Sub Total</p>
                    <p className="m-0 text-center">
                      {'110000'.toLocaleString('en-IN') ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <p className="m-0">Discount</p>
                    <p className="m-0 text-center">
                      {'110000'.toLocaleString('en-IN') ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td></td>
                  <td className="table-cell-header d-flex justify-content-between">
                    <p className="m-0">Grand Total</p>
                    <p className="m-0 text-center">
                      {'110000'.toLocaleString('en-IN') ?? 0}
                    </p>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
        </div>
      </div>

      <div>
        <div className="mt-4 break-avoid">
          <p className="notice-header ps-4">Terms & Conditions:</p>
        </div>

        <div className="mt-2 break-avoid d-flex">
          <p className="notice-text ps-4">-</p>
          <p className="notice-text ps-2">
            Flight and Package prices are subjected to availability.
          </p>
        </div>
        <div className="mt-2 break-avoid d-flex">
          <p className="notice-text ps-4">-</p>
          <p className="notice-text ps-2">
            Air India (the selected carrier may require you to self-check in the
            luggage during transit.)
          </p>
        </div>
        <div className="mt-2 break-avoid d-flex">
          <p className="notice-text ps-4">-</p>
          <p className="notice-text ps-2">
            Rate quoted is subject to change in review of fluctuating exchange
            rate
          </p>
        </div>
        <div className="mt-2 break-avoid d-flex">
          <p className="notice-text ps-4">-</p>
          <p className="notice-text ps-2">
            We are not holding any reservations for air seats & hotel rooms etc.
          </p>
        </div>
        <div className="mt-2 break-avoid d-flex">
          <p className="notice-text ps-4">-</p>
          <p className="notice-text ps-2">
            FirstTrip Ltd. reserves the right to change any of the above details
            if deemed necessary without prior notice
          </p>
        </div>
      </div>
    </div>
  );
};

export default GroupFareBookingInvoicePreview;
