import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import ActiveStatusTableCell from '../../../common/components/TableComponents/ActiveStatusTableCell';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

function CodeShareBlockTable({
  data,
  dataLoading,
  page,
  size,
  codeShareBlockId: codeShareBlockIdFromParent,
  setCodeShareBlockId: setCodeShareBlockIdFromParent
}) {
  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'marketingAirlineCode'
    },
    {
      field: 'marketingAirlineName'
    },
    {
      field: 'operatingAirlineCode'
    },
    {
      field: 'operatingAirlineName'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                onClick={() => setCodeShareBlockIdFromParent(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={codeShareBlockIdFromParent === row?.id}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <>
      <SimpleTableBuilder
        columns={tableColumns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </>
  );
}

export default CodeShareBlockTable;
