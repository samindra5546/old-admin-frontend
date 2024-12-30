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
              <p className="font-w600">Price Adjustment for Reissue</p>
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
              <p className="font-w600">Reissue Penalty</p>
            </td>
            <td className="text-end pe-5">
              {orderDetails?.reIssuePenalty?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              <p className="font-w600">FirstTrip Service Charge</p>

              {!!orderDetails?.totalEMIFeesAmount && (
                <p>
                  EMI{' '}
                  {`(${orderDetails?.emiCustomerChargeRate || 0}% for ${orderDetails?.emiMonth || 0} Month${orderDetails?.emiMonth > 1 ? 's' : ''})`}{' '}
                </p>
              )}
            </td>
            <td className="text-end pe-5">
              <p>{orderDetails?.firstTripServiceCharge?.toLocaleString('en-IN')}</p>

              {!!orderDetails?.totalEMIFeesAmount &&  <p>
              {(orderDetails?.totalEMIFeesAmount || 0)?.toLocaleString('en-IN')}
              </p>}
            </td>
          </tr>

          <tr className={`${orderDetails?.charge === 0 ? 'd-none' : ''}`}>
            <td></td>
            <td></td>
            <td className="font-w600">Other Charge</td>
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
              <p className="font-w600 colored-cell ps-1">You pay</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="font-w600 colored-cell pe-4">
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
