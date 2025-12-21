import React from 'react';
import { useNavigate } from 'react-router-dom';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import CustomTable from '../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';

const CRMCustomerTable = ({ data, dataLoading, page, size }) => {
  const navigate = useNavigate();
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'customerId',
      headerName: <>Customer ID</>
    },
    {
      field: 'customerName',
      headerName: <>Customer Name</>
    },
    {
      field: 'email',
      headerName: <>Email</>
    },
    {
      field: 'phone',
      headerName: <>Phone Number</>
    },
    {
      field: 'signUpDate',
      headerClasses: 'w-10',
      headerName: <>Sign Up Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} <span> - </span>
          {timeFormatter(value)}
        </>
      )
    },
    {
      field: 'lastActiveDate',
      headerName: <>last Active Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} <span> - </span>
          {timeFormatter(value)}
        </>
      )
    },

    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => (
        <div className="d-flex ">
          {row?.status === 'Active' ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </div>
      )
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={CrmComponentCode?.CustomerDetails}>
            <button
              onClick={() =>
                navigate(`/crm-all-customers/crm-customer-profile/${row.id}`)
              }
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="View Profile">
              <i className="fas fa-eye"></i>
            </button>
          </PermissionWrapper>
        </div>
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

export default CRMCustomerTable;
