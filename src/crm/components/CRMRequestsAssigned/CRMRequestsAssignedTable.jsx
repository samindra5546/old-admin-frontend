import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useCrmUpdate from '../../hooks/useCrmUpdate';
import {
  archiveConfirmation,
  handOverConfirmation,
  onHoldConfirmation,
  resolveConfirmation
} from '../../utilities/helper/crmSwalConfirmations';

const CRMRequestsAssignedTable = ({ data, dataLoading, refetch }) => {
  const [supportId, setSupportId] = useState('');
  const [userId, setUserId] = useState('');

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
    {
      field: 'assignedTo',
      headerName: <>Assigned</>
    },
    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-info me-1"></i>{' '}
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
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="On Hold"
            onClick={() => onHoldRequestHandler(row?.supportId)}>
            <i className="fa-solid fa-hand"></i>
          </button>
          <button
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Hand Over"
            onClick={() => handOverRequestHandler(row?.supportId)}>
            <i className="fa-solid fa-handshake"></i>
          </button>

          <button
            className="btn btn-success shadow btn-xs sharp me-1"
            title="Resolve"
            onClick={() => resolveRequestHandler(row?.supportId)}>
            <i className="fa-solid fa-thumbs-up"></i>
          </button>
          <button
            className="btn btn-danger shadow btn-xs sharp me-1"
            title="Archive"
            onClick={() => archiveHandler(row?.supportId)}>
            <i className="fa-solid fa-inbox"></i>
          </button>
        </div>
      )
    }
  ];

  // getting user data
  const { data: { data: usersData = [] } = {} } = useQuery([
    `/api/Support/DropdownForHandOverToAdminUsers`
  ]);

  //Resolve Request Mutation
  const { mutate: resolveRequestMutate } = useCrmUpdate({
    endpoint: `/api/Support/ResolvedSupportTicket/${supportId}`,
    onSuccess: () => {
      setSupportId('');
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'Support ticket has been resolved.',
        icon: 'success'
      });
    }
  });

  // on Hold request Mutation
  const { mutate: onHoldRequestMutate } = useCrmUpdate({
    endpoint: `/api/Support/OnHoldSupportTicket/${supportId}`,
    onSuccess: () => {
      setSupportId('');
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'Support ticket has been move on-hold.',
        icon: 'success'
      });
    }
  });
  // hand over request Mutation
  const { mutate: handOverRequestMutate } = useCrmUpdate({
    endpoint: `/api/Support/HandOverSupport/${userId}/${supportId}`,
    onSuccess: () => {
      setSupportId('');
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'Support ticket has been assigned.',
        icon: 'success'
      });
    }
  });

  //Archive Mutation
  const { mutate: archiveMutate } = useCrmUpdate({
    endpoint: `/api/Support/ArchivedSupport`,
    onSuccess: () => {
      setSupportId('');
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'Support ticket has been Archived.',
        icon: 'success'
      });
    }
  });

  // Archive Handler
  const archiveHandler = (supportId) => {
    if (supportId) {
      setSupportId(supportId);
      archiveConfirmation().then(({ isConfirmed, value }) => {
        if (isConfirmed) {
          archiveMutate({ supportId: supportId, remarks: value });
        }
      });
    }
  };

  // hand over Handler
  const handOverRequestHandler = async (supportId) => {
    if (supportId) {
      setSupportId(supportId);

      // option data generated
      let model = [];
      usersData?.forEach((element = {}) => {
        model[element.id] = element.name;
      });
      const inputOptions = new Promise((resolve) => {
        setTimeout(() => {
          resolve(model);
        }, 1000);
      });
      // mutation submission
      handOverConfirmation(inputOptions).then(({ value, isConfirmed }) => {
        setUserId(value);
        if (isConfirmed) {
          handOverRequestMutate(supportId);
        }
      });
    }
  };

  // resolve Handler
  const resolveRequestHandler = (supportId) => {
    if (supportId) {
      setSupportId(supportId);
      resolveConfirmation().then((result) => {
        if (result.isConfirmed) {
          resolveRequestMutate(supportId);
        }
      });
    }
  };

  // onHold Handler
  const onHoldRequestHandler = (supportId) => {
    if (supportId) {
      setSupportId(supportId);
      onHoldConfirmation().then((result) => {
        if (result.isConfirmed) {
          onHoldRequestMutate(supportId);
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

export default CRMRequestsAssignedTable;
