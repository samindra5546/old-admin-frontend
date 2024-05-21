import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';
import { dateFormatter } from '../../visa-utils/dateFormatter';

export const VisaBookingPaymentHistoryTable = ({
  paymentData,
  setClaimData,
  setRowID = () => {}
}) => {
  const columnHelper = createColumnHelper();
  const { claimGenerationListDataResponse, claimGenerationBookingResponse } =
    paymentData;

  const paymentHistoryActionFn = (row) => {
    return (
      <div className="text-end">
        {row.row.index == 0 && !row?.row?.original?.paymentAmount && (
          <button
            className="btn btn-info shadow btn-xs sharp me-1"
            type="button"
            onClick={() => {
              setClaimData((prevState) => ({
                ...prevState,
                id: row.getValue(),
                amount: row.row.getValue('claimAmount'),
                updateMode: true,
                updateValue: row.row.getValue('claimAmount')
              }));
            }}>
            <i className="fas fa-pen"></i>
          </button>
        )}
        <button
          className="btn btn-info shadow btn-xs sharp me-1"
          type="button"
          onClick={() => {
            setRowID(row.getValue());
          }}>
          <i className="fas fa-envelope"></i>
        </button>
      </div>
    );
  };

  const PaymentHistoryColumns = [
    columnHelper.accessor('claimDate', {
      header: () => <span>Claim Date</span>,
      cell: (data) => dateFormatter(data.getValue())
    }),
    columnHelper.accessor('paymentDate', {
      header: () => <span>Payment Date</span>,
      cell: (data) => dateFormatter(data.getValue())
    }),
    columnHelper.accessor('paymentSource', {
      header: () => <span>Payment Source</span>
    }),
    columnHelper.accessor('reference', {
      header: () => <span>Reference</span>
    }),
    columnHelper.accessor('claimAmount', {
      header: () => <div className="text-end">Claim Amount</div>,
      cell: (data) => <div className="text-end">{data.getValue()}</div>
    }),
    columnHelper.accessor('paymentAmount', {
      header: () => <div className="text-end">Payment Amount</div>,
      cell: (data) => <div className="text-end">{data.getValue()}</div>
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>
    }),
    columnHelper.accessor('id', {
      header: () => <span className="d-block text-center">Action</span>,
      cell: paymentHistoryActionFn
    })
  ];

  return (
    <CustomTourTableClient
      columns={PaymentHistoryColumns}
      data={claimGenerationListDataResponse}
      title="Payment History List"
    />
  );
};

