import React from 'react';
import { Table } from 'react-bootstrap';

const OrderForTicketReIssue = ({
  orderDetails = {},
  paymentMode = '',
  isPaid = false
}) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border order-details-container">
      <Table>
        <thead>
          <tr>
            <th className="fw-bold">Product/ Services</th>
            <th></th>
            <th className="fw-bold">Order Summery</th>
            <th className="text-end pe-5 fw-bold">Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <p className="fw-bold">1. Flight(s)</p>
            </td>
            <td></td>
            <td>
              <p className="fw-bold">Price Adjustment for Reissue</p>
              <p>Booking ID {orderDetails?.bookingId}</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.adjustmentPrice?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              <p className="fw-bold">Reissue Penalty</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.reIssuePenalty?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              <p className="fw-bold">FirstTrip Service Charge</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.firstTripServiceCharge?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>Charge</td>
            <td className="text-end pe-5">
              {orderDetails?.charge?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td>
              <p className="fw-bold">Form of Payment</p>
            </td>
            <td className={isPaid ? 'paid-invoice-icon' : ''}>{paymentMode}</td>
            <td className="pe-0">
              <p className="fw-bold colored-cell ps-1">You pay</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="fw-bold colored-cell pe-4">
                {orderDetails?.reIssueAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default OrderForTicketReIssue;
