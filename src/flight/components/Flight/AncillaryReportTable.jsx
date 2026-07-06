import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

const AncillaryReportTable = ({ data, dataLoading, page, size }) => {
  // Table Columns
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'departureDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'supplierPNR'
    },
    {
      field: 'airlinePNR'
    },
    {
      field: 'passportNumber'
    },
    {
      field: 'platingCarrierName',
      headerName: 'Airline Name'
    },

    { field: 'flightRoute' },
    {
      field: 'commonSupplierName',
      headerName: 'Supplier Name',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'ancillaryType',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'ancillaryCoverageType',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'uniquePassengerName',
      headerName: 'Passenger Name'
    },
    {
      field: 'loungeCode'
    },
    {
      field: 'conversionRate'
    },
    {
      field: 'supplierFeeForeign',
      headerName: 'Supplier Fee (USD)'
    },
    {
      field: 'bundledSupplierFeeForeign',
      headerName: 'Bundle Supplier Fee (USD)'
    },
    {
      field: 'markupForeign',
      headerName: 'Markup (USD)'
    },
    {
      field: 'bundledMarkupForeign',
      headerName: 'Bundle Markup (USD)'
    },
    {
      field: 'purchasePriceForeign',
      headerName: 'Purchase Price (USD)'
    },
    {
      field: 'purchasePriceBDT',
      headerName: 'Purchase Price (BDT)'
    },
    {
      field: 'bundledPurchasePriceForeign',
      headerName: 'Bundle Purchase Price (USD)'
    },
    {
      field: 'bundledPurchasePriceBDT',
      headerName: 'Bundle Purchase Price (BDT)'
    },
    {
      field: 'sellingPriceForeign',
      headerName: 'Selling Price (USD)'
    },
    {
      field: 'sellingPriceBDT',
      headerName: 'Selling Price (BDT)'
    },
    {
      field: 'bundledSellingPriceForeign',
      headerName: 'Bundle Selling Price (USD)'
    },
    {
      field: 'bundledSellingPriceBDT',
      headerName: 'Bundle Selling Price (BDT)'
    },
    {
      field: 'cancellationPolicy'
    },
    {
      field: 'refundableUntil',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'refundAmount',
      headerName: 'Refund Amount (USD)'
    },
    {
      field: 'statusName',
      headerName: 'Status',
      renderCell: ({ row }) =>
        row?.statusName === 'Success' ? (
          <span className="text-green">{row?.statusName}</span>
        ) : (
          <span className="text-warning">{row?.statusName}</span>
        )
    }
  ];

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />
      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default AncillaryReportTable;
