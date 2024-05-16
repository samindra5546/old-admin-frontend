import React from 'react';
import { Table } from 'react-bootstrap';

export default function OrderDetailsForGroupFare({ orderDetailsData = {} }) {
  const {
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
    paymentStatus
  } = orderDetailsData;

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
            <td className="pb-0">
              <p className="fw-bold">Group Fare</p>
            </td>
            <td></td>
            <td></td>
            <td className="fw-bold text-end pe-5 pb-0">
              {totalSellingPrice?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pe-0 pt-0">
              <p className="ps-1">Discount</p>
            </td>
            <td className="text-end pe-5 pt-0">
              {totalDiscount?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pe-0">
              <p className="fw-bold colored-cell ps-1">Grand Total</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="fw-bold colored-cell pe-4">
                {netInvoiceAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>

          <tr>
            <td className="py-0">
              <p className="fw-bold">Form of Payment</p>
            </td>
            <td
              className={
                paymentStatus?.toLowerCase() === 'paid'
                  ? 'paid-invoice-icon'
                  : ''
              }>
              {paymentMethod}
            </td>
            <td className="pe-0 py-0">
              <p className="ps-1">Total Paid Amount</p>
            </td>
            <td className="text-end ps-0 pe-4 py-0">
              <p className="pe-4">{totalPaidAmount?.toLocaleString('en-IN')}</p>
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pe-0 pt-0">
              <p className="fw-bold ps-1">Total Due Amount</p>
            </td>
            <td className="text-end ps-0 pe-4 pt-0">
              <p className="fw-bold pe-4">
                {totalDueAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}
