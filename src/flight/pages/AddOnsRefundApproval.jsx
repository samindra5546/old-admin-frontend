import { useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../utilities/dateFormatter';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import useFlightUpdate from '../hooks/useFlightUpdate';

const AddOnsRefundApproval = () => {
  const { page, size } = useUrlPagination();
  const [advanceSearchQuery, setQueryFilters] = useState('');
  const [invoiceId, setInvoiceId] = useState(null);

  const { control, handleSubmit, reset } = useForm();

  //getting all  data
  const {
    mutate,
    isLoading: allRefundApprovalQueueLoading,
    data: { data: { data: allRefundApprovalQueueData = {} } = {} } = {}
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/AllTicket/GetAllInvoiceInfoForAddonsRefund?PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const { mutate: statusUpdateMutation } = useFlightUpdate({
    endpoint: `/api/AllTicket/InvoiceStatusUpdateForAddonsRefundApproval?invoiceId=${invoiceId}`,
    onSuccess: () => {
      mutate();
      setInvoiceId(null);
    }
  });

  const searchFields = [
    {
      name: 'uniqueTransId',
      label: 'Unique Transaction ID'
    },
    {
      name: 'bookingCode',
      label: 'Booking ID'
    },
    {
      name: 'PNR',
      label: 'Supplier PNR'
    },
    {
      name: 'airlinePNR'
    }
  ];

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'uniqueTransId',
      headerName: 'Unique Transaction ID'
    },
    {
      field: 'bookingCode',
      headerName: 'Booking ID'
    },
    {
      field: 'invoiceCode'
    },
    {
      field: 'supplierPNR'
    },
    {
      field: 'airlinePNR'
    },
    {
      field: 'invoiceDate',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : null;
      }
    },
    {
      field: 'invoiceType'
    },
    {
      field: 'paymentStatusName',
      headerName: 'Payment Status'
    },
    {
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="Approve"
            onClick={() => handleStatus(row?.invoiceId)}
            disabled={row?.paymentStatus === 3}>
            <i className="fa-solid fa-circle-check"></i>
          </button>
        );
      }
    }
  ];

  const handleStatus = async (id) => {
    setInvoiceId(id);
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'Status can not revert to previous state!',
      showCancelButton: true,
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      statusUpdateMutation();
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      mutate();
    }, 100);

    return () => clearTimeout(timeout);
  }, [page, size, advanceSearchQuery]);

  return (
    <Fragment>
      <PageTitle
        activeMenu="Add Ons Refund Approval"
        motherMenu="Revenue Action"
      />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Add Ons Refund Approval</h4>
            </div>

            <FilterFormBuilder
              control={control}
              handleSubmit={handleSubmit}
              reset={reset}
              show={true}
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
              mutate={mutate}
            />
          </div>

          <div className="card-body table-container">
            <SimpleTableBuilder
              columns={columns}
              data={allRefundApprovalQueueData?.data}
              tableLoading={allRefundApprovalQueueLoading}
            />

            <TablePagination
              totalPages={allRefundApprovalQueueData?.totalPages}
              totalRecords={allRefundApprovalQueueData?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default AddOnsRefundApproval;
