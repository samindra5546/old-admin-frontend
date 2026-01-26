import { Fragment } from 'react';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';

const DynamicChargeManagementTable = ({
  data,
  dataLoading,
  page,
  size,
  updateHandler,
  markupForUpdateId,
  handleDuplicate
}) => {
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name'
    },
    {
      field: 'suppliers',
      renderCell: ({ value }) => <div>{value?.map((v) => v)?.join(', ')}</div>
    },
    {
      field: 'tripTypes',
      renderCell: ({ value }) => <div>{value?.map((v) => v)?.join(', ')}</div>
    },
    {
      field: 'voidChargeAdult',
      headerName: 'Void Charge (Adult)'
    },
    {
      field: 'voidChargeChild',
      headerName: 'Void Charge (Child)'
    },
    {
      field: 'voidChargeInfant',
      headerName: 'Void Charge (Infant)'
    },
    {
      field: 'reissueChargeAdult',
      headerName: 'Re-Issue Charge (Adult)'
    },
    {
      field: 'reissueChargeChild',
      headerName: 'Re-Issue Charge (Child)'
    },
    {
      field: 'reissueChargeInfant',
      headerName: 'Re-Issue Charge (Infant)'
    },
    {
      field: 'refundChargeAdult',
      headerName: 'Refund Charge (Adult)'
    },
    {
      field: 'refundChargeChild',
      headerName: 'Refund Charge (Child)'
    },
    {
      field: 'refundChargeInfant',
      headerName: 'Refund Charge (Infant)'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              onClick={() => updateHandler(row?.id)}
              disabled={markupForUpdateId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          <button
            title="Click to copy and create"
            onClick={() => handleDuplicate(row?.id)}
            className="btn btn-warning shadow btn-xs sharp me-1">
            <i className="fa-solid fa-copy"></i>
          </button>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <SimpleTableBuilder
        columns={columns}
        data={data?.data}
        dataLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </Fragment>
  );
};

export default DynamicChargeManagementTable;
