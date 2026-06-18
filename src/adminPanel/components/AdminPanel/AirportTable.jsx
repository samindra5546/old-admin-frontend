import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import ActiveStatusTableCell from '../../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';

const AirportTable = ({ data, dataLoading, updateHandler, id }) => {
  const { page, size } = useUrlPagination();

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Airport Name'
    },
    {
      field: 'code',
      headerName: 'Airport Code'
    },
    {
      field: 'cityName'
    },
    {
      field: 'countryName'
    },
    {
      field: 'isDomestic',
      headerName: 'Domestic',
      bodyClasses: 'text-center',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        )
    },
    {
      field: 'latDeg',
      headerName: 'Latitude'
    },
    {
      field: 'longDeg',
      headerName: 'Longitude'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => updateHandler(row?.id)}
              disabled={id === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.Delete}></PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </>
  );
};

export default AirportTable;
