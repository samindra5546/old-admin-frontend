import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { prettyDateTime } from '../../utilities/dateFormatter';
import useCodUpdate from '../hooks/useCodUpdate';
import { useForm } from 'react-hook-form';

const CodPayment = () => {
  const [queryFilters, setQueryFilters] = useState('isCashHandOver=false');
  const [paymentId, setPaymentId] = useState(null);

  const { page, size, rollbackPageByRecords } = useUrlPagination();
  const { control, handleSubmit, reset } = useForm();

  const { data: { data: cashOnDeliveryUser = [] } = {} } = useQuery([
    '/api/CashOnDeliveryUser/DropdownForCashOnDeliveryUsers'
  ]);

  const isCashReceivedOptions = [
    {
      name: 'Received',
      id: 'true'
    },
    {
      name: 'Not Received',
      id: 'false'
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'ticketDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'airlinePNR'
    },
    {
      field: 'codUserName',
      headerName: 'COD User'
    },
    {
      field: 'isCashReceived',
      renderCell: ({ value }) => (value ? 'Received' : 'Not Received')
    },
    {
      field: 'cashReceivedByUserName',
      headerName: 'Cash Received By'
    },
    {
      field: 'cashReceivedDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'ticketPrice'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          !row?.isCashReceived && (
            <div className="d-flex gap-1 justify-content-center">
              <PermissionWrapper componentCode={FlightComponentCode?.Update}>
                <button
                  className="btn btn-secondary shadow btn-xs sharp me-1"
                  title="Mark As Payment"
                  onClick={() => handlePaymentUpdate(row?.id)}>
                  <i className="fa-solid fa-money-check-dollar"></i>
                </button>
              </PermissionWrapper>
            </div>
          )
        );
      }
    }
  ];

  const searchFields = [
    {
      label: 'Is Cash Received',
      name: 'isCashHandOver',
      controller: ReactSelectInputController,
      inputProps: {
        options: isCashReceivedOptions,
        isClearable: true
      }
    },
    {
      name: 'codUserId',
      label: 'COD User',
      controller: ReactSelectInputController,
      inputProps: {
        options: cashOnDeliveryUser,
        isClearable: true
      }
    },
    {
      name: 'bookingCode'
    }
  ];

  const {
    data: { data: allCodPaymentData = {} } = {},
    isLoading: allCodPaymentLoading,
    refetch
  } = useQuery(
    [
      `/api/CashOnDeliveryPaymentReceive/GetPaymentReceiveList?PageNumber=${page}&PageSize=${size}&${queryFilters}`,
      queryFilters
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { mutateAsync: mutationAync } = useCodUpdate({
    endpoint: `/api/CashOnDeliveryPaymentReceive/PaymentReceiveUpdateForComplete?RequestId=${paymentId}`,
    isMultiPart: true,
    onSuccess: () => {
      refetch();
    }
  });

  const handlePaymentUpdate = async (id) => {
    if (!id) return;
    setPaymentId(id);

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to mark this payment as received?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      await mutationAync();
    }
    setPaymentId(null);
  };

  return (
    <div>
      <PageTitle activeMenu="Payment Received" motherMenu="Cash on Delivery" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Payment Received</h4>
          </div>

          <FilterFormBuilder
            control={control}
            handleSubmit={handleSubmit}
            reset={reset}
            show={true}
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
            defaultValues={{
              isCashHandOver: 'false'
            }}
          />
        </div>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allCodPaymentData?.data}
              tableLoading={allCodPaymentLoading}
            />

            <TablePagination
              totalPages={allCodPaymentData?.totalPages}
              totalRecords={allCodPaymentData?.totalRecords}
            />
          </div>
        </PermissionWrapper>
      </div>
    </div>
  );
};

export default CodPayment;
