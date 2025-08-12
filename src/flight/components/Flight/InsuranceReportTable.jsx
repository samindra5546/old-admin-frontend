import { prettyDateTime } from '../../../utilities/dateFormatter';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

const InsuranceReportTable = ({ data, dataLoading, page, size }) => {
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
      field: 'platingCarrierName',
      headerName: 'Airline Name'
    },

    { field: 'flightRoute' },
    { field: 'flightType' },
    {
      field: 'insuranceSupplierName',
      headerName: 'Supplier Name'
    },
    // {
    //   field: 'policyType',
    //   renderCell: () => ''
    // },
    {
      field: 'invoiceType'
    },
    {
      field: 'insuranceTypeName',
      headerName: 'Insurance Type'
    },
    {
      field: 'insuranceSellingPrice',
      headerName: 'Amount'
    },
    {
      field: 'uniquePassengerName',
      headerName: 'Passenger Name'
    },
    {
      field: 'status'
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

export default InsuranceReportTable;
