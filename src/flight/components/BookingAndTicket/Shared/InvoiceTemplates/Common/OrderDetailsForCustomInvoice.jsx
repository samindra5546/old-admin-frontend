import React from 'react';
import { Table } from 'react-bootstrap';

const OrderDetailsForCustomInvoice = ({
  emiMonth = '',
  totalEMIFeesAmount = '',
  emiCustomerChargeRate = '',
  otherCharge = '',
  amount = '',
  remarks = '',
  paymentMode = '',
  isPaid = false
}) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border order-details-container">
      <Table>
        <thead>
          <tr>
            <th className="fw-semibold">Product/ Services</th>
            <th></th>
            <th className="fw-semibold">Order Summery</th>
            <th className="text-end pe-5 fw-semibold">Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="font-w600">Other Charge</td>
            <td></td>
            <td className="font-w600">{remarks}</td>
            <td className="font-w600 text-end pe-5">
              {otherCharge?.toLocaleString('en-IN') ?? 0}
            </td>
          </tr>

          <tr>
            <td></td>
            <td colSpan={3}></td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>
              {!!totalEMIFeesAmount && (
                <p>
                  EMI{' '}
                  {`(${emiCustomerChargeRate || 0}% for ${emiMonth || 0} Month${emiMonth > 1 ? 's' : ''})`}{' '}
                </p>
              )}
            </td>
            <td className="text-end ps-0 pe-4">
              {!!totalEMIFeesAmount && (
                <p className="pe-4">
                  {(totalEMIFeesAmount || 0)?.toLocaleString(
                    'en-IN'
                  )}
                </p>
              )}
            </td>
          </tr>

          <tr>
            <td>
              <p className="font-w600">Form of Payment</p>
            </td>

            <td className={`font-w600 ${isPaid ? 'paid-invoice-icon' : ''}`}>
              {paymentMode}
            </td>

            <td className="font-w600 pe-0 ps-0">
              <p className="colored-cell ps-2">Total Amount</p>
            </td>

            <td className="text-end ps-0 pe-4">
              <p className="font-w600 colored-cell pe-4">
                {amount?.toLocaleString('en-IN') ?? 0}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};
export default OrderDetailsForCustomInvoice;
