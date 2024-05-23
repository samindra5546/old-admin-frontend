import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const CRMArchivedRequestsTable = ({ data, dataLoading }) => {
  // Table Columns
  const columns = [
    {
      field: 'supportCode',
      headerName: <>Support ID</>
    },
    {
      field: 'customerId',
      headerName: <>Customer ID</>
    },
    {
      field: 'createdOn',
      headerName: <>Generated on</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} - {timeFormatter(value)}
        </>
      )
    },
    {
      field: 'modifiedOn',
      headerName: <>Last Updated</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} - {timeFormatter(value)}
        </>
      )
    },
    {
      field: 'email',
      headerName: <>Email</>
    },
    {
      field: 'phone',
      headerName: <>Phone</>
    },
    {
      field: 'serviceName',
      headerName: <>service</>
    },
    {
      field: 'supportTypeName',
      headerName: <>Support Type</>
    },
    {
      field: 'supportDescription',
      headerName: <>Support Description</>
    },
    {
      field: 'remarks',
      headerName: <>Remarks</>
    },
    {
      field: 'attachmentUrl',
      headerName: <>attachment</>,
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            View attachment
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    { field: 'assignedTo', headerName: <>Assigned To</> },
    {
      field: 'remarks',
      headerName: <>Remarks</>
    },
    {
      field: 'status',
      headerName: <>status</>,
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i
              className={`fa fa-circle ${
                row?.status === 'Unassigned'
                  ? 'text-warning'
                  : row?.status === 'InProgress'
                    ? 'text-info'
                    : row?.status === 'OnHold'
                      ? 'text-primary'
                      : row?.status === 'Resolved'
                        ? 'text-success'
                        : row?.status === 'Archived'
                          ? 'text-danger'
                          : ''
              } me-1`}
            />
            {convertToTitleCase(row?.status)}
          </div>
        );
      }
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

export default CRMArchivedRequestsTable;
