import React from 'react';
import { Table } from 'react-bootstrap';

const OrderForTicketRefund = ({
  orderDetails = {},
  paymentMode = '',
  isPaid = false
}) => {
  console.log(orderDetails);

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
              <p className="fw-bold">Original Ticket Price</p>
              <p>Booking ID {orderDetails?.bookingId}</p>
            </td>
            <td className="text-end pe-5 colored-refund-text">
              -{orderDetails?.originalTicketPrice?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              <p className="fw-bold">Refund Penalty</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.refundPenalty?.toLocaleString('en-IN')}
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
            <td className="text-end pe-5 colored-refund-text">
              -{orderDetails?.charge?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td>
              <p className="fw-bold">Form of Payment</p>
            </td>
            <td className={isPaid ? 'paid-invoice-icon' : ''}>{paymentMode}</td>
            <td className="pe-0">
              <p className="fw-bold colored-refund-bg ps-1">Refund Amount</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="fw-bold colored-refund-bg pe-4">
                -{orderDetails?.refundAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default OrderForTicketRefund;
