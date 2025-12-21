import React from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import ActiveStatusTableCell from '../../../../common/components/TableComponents/ActiveStatusTableCell';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import CustomTable from '../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import { prettyDateTime } from '../../../../utilities/dateFormatter';

export default function EmiConfigurationTable({
  data,
  dataLoading,
  page,
  size,
  configId: configIdFromParent,
  setConfigId: setConfigIdFromParent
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
      field: 'serviceCodeName',
      headerName: 'Service'
    },
    {
      field: 'bankInfoName'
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
      headerName: 'Minimum EMI Amount',
      field: 'minimumEMIAmount'
    },
    {
      headerName: 'Payment Method',
      field: 'paymentMethodName'
    },
    {
      field: 'inActiveDate',
      headerName: 'Inactive Date',
      renderCell: ({ value }) => (value ? prettyDateTime(value, true) : 'N/A')
    },
    {
      field: 'priority'
    },
    {
      field: 'isActive',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'emiConfigurationDetails',
      headerName: 'EMI Charges',
      renderCell: ({ value }) => (
        <div className="d-flex flex-nowrap flex-xl-wrap fs-16 gap-1">
          {value?.map((item) => (
            <span
              key={item?.id}
              className="d-flex gap-1 items-center badge badge-pill badge-primary">
              <span>{item?.customerChargeRate}%</span>
              <span>-</span>
              <span className="font-w600">{item?.month} M</span>
            </span>
          ))}
        </div>
      )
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
                onClick={() => setConfigIdFromParent(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={configIdFromParent === row?.id}>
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
      <CustomTable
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
