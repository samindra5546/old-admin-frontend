import React from 'react';
import { Table } from 'react-bootstrap';

const OrderForTicketRefund = ({
  orderDetails = {},
  bookingId,
  paymentMode = '',
  isPaid = false
}) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border order-details-container">
      <Table>
        <thead>
          <tr>
            <th className="font-w600">Product/ Services</th>
            <th></th>
            <th className="font-w600">Order Summery</th>
            <th className="text-end pe-5 font-w600">Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <p className="font-w600">1. Flight(s)</p>
            </td>
            <td></td>
            <td>
              <p className="font-w600">Original Ticket Price</p>
              <p>Booking ID {bookingId}</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.originalTicketPrice?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              <p className="font-w600">Discount (-)</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.discount?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              <p className="font-w600">Refund Penalty (-)</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.refundPenalty?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              <p className="font-w600">FirstTrip Service Charge (-)</p>
              {!!orderDetails?.totalEMIFeesAmount && (
                <p>
                  EMI{' '}
                  {`(${orderDetails?.emiCustomerChargeRate || 0}% for ${orderDetails?.emiMonth || 0} Month${orderDetails?.emiMonth > 1 ? 's' : ''})`}{' '}
                </p>
              )}
            </td>
            <td className="text-end pe-5">
              <p>
                {orderDetails?.firstTripServiceCharge?.toLocaleString('en-IN')}
              </p>

              {!!orderDetails?.totalEMIFeesAmount && (
                <p>
                  {(orderDetails?.totalEMIFeesAmount || 0)?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}
            </td>
          </tr>

          <tr className={`${orderDetails?.charge === 0 ? 'd-none' : ''}`}>
            <td></td>
            <td></td>
            <td className={'font-w600 text-wrap'}>
              Other Charge{' '}
              {!!orderDetails?.remarks && (
                <span className="fw-normal text-break">
                  ({orderDetails?.remarks})
                </span>
              )}
            </td>
            <td className="text-end pe-5">
              {orderDetails?.charge?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td>
              <p className="font-w600">Form of Payment</p>
            </td>
            <td className={isPaid ? 'paid-invoice-icon' : ''}>{paymentMode}</td>
            <td className="pe-0">
              <p className="font-w600 colored-refund-bg ps-1">Refund Amount</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="font-w600 colored-refund-bg pe-4">
                {orderDetails?.refundAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default OrderForTicketRefund;
