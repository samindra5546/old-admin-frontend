import { Fragment } from 'react';
import {
  dateFormatter,
  timeFormatter
} from '../../../../../utilities/dateFormatter';
import CustomTable from '../../../Common/TableComponents/CustomTable';

const InvoiceRegistryTable = ({
  allInvoicesLoading = false,
  allInvoices = []
}) => {
  const columns = [
    {
      field: 'generatedOn',
      headerClasses: 'w-10',
      headerName: (
        <>
          Generated <br /> on
        </>
      ),
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} <br />
          {timeFormatter(value)}
        </>
      )
    },
    {
      field: 'generatedBy',
      headerName: (
        <>
          Generated <br /> by
        </>
      )
    },
    {
      field: 'invoiceNumber',
      headerName: (
        <>
          Invoice <br /> Number
        </>
      )
    },
    {
      field: 'costComponent',
      headerName: (
        <>
          Cost <br /> Component
        </>
      )
    },
    {
      field: 'remarks'
    },
    {
      field: 'amount',
      headerName: (
        <>
          Invoice <br /> Amount <br /> (BDT)
        </>
      ),
      renderCell: ({ value }) => value?.toLocaleString('en-IN') ?? 0
    },
    {
      field: 'paymentStatus',
      headerName: (
        <>
          Payment <br /> Status
        </>
      )
    },
    {
      field: 'paidOn',
      headerName: (
        <>
          Paid <br /> on
        </>
      ),
      renderCell: ({ value }) =>
        !!value && (
          <>
            {dateFormatter(value)} <br />
            {timeFormatter(value)}
          </>
        )
    },
    {
      field: 'trxId',
      headerName: <>Trx ID</>
    },
    {
      field: 'paymentGatewayName',
      headerName: <>PGW</>
    }
  ];

  return (
    <Fragment>
      <CustomTable
        columns={columns}
        data={allInvoices}
        tableLoading={allInvoicesLoading}
      />
    </Fragment>
  );
};

export default InvoiceRegistryTable;
