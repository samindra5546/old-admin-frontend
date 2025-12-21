import React from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { CrmComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useCrmUpdate from '../../hooks/useCrmUpdate';
import { unarchiveConfirmation } from '../../utilities/helper/crmSwalConfirmations';

const CRMMyArchivedRequestsTable = ({
  data,
  dataLoading,
  refetch,
  page,
  size
}) => {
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
            View attachment<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <div>N/A</div>
        );
      }
    },
    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i>{' '}
            {convertToTitleCase(row?.status)}
          </div>
        );
      }
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={CrmComponentCode?.Archived}>
            <button
              className="btn btn-danger shadow btn-xs sharp me-1"
              title="Unarchived"
              onClick={() => unarchiveHandler(row?.supportId)}>
              <i className="fa-solid fa-rotate-right"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  //UnArchive Mutation
  const { mutate: unArchiveMutate } = useCrmUpdate({
    endpoint: `/api/Support/ChangeStatusArchivedToUnArchived`,
    onSuccess: () => {
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'Support ticket has been Un-Archived.',
        icon: 'success'
      });
    }
  });

  // Archive Handler
  const unarchiveHandler = (supportId) => {
    if (supportId) {
      unarchiveConfirmation().then(({ isConfirmed, value }) => {
        if (isConfirmed) {
          unArchiveMutate({ supportId: supportId, remarks: value });
        }
      });
    }
  };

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

export default CRMMyArchivedRequestsTable;
