import React, { Fragment } from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import SimpleTableBuilder from '../../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../Common/TableComponents/TablePagination';

const AirlineTourCodeTable = ({
  data,
  dataLoading,
  page,
  size,
  updateHandler,
  airlineTourCodeIdForUpdate,
  handleDuplicate,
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
      field: 'name',
      headerName: 'Tour Code Name'
    },
    {
      field: 'tourCode',
      headerName: 'Tour Code',
      renderCell: ({ value }) => <strong>{value || 'N/A'}</strong>
    },
    {
      field: 'airlineCode'
    },
    {
      field: 'airlineName'
    },
    {
      field: 'validFrom',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'validTo',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'inboundStartDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'inboundEndDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'outboundStartDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'outboundEndDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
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
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              onClick={() => updateHandler(row?.id)}
              disabled={airlineTourCodeIdForUpdate === row?.id}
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

export default AirlineTourCodeTable;
