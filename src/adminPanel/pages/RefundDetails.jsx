import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { formatNum } from '../../utilities/helperUtils';
import SendRefundDetailsEmail from '../components/AdminPanel/SendRefundDetailsEmail';
import adminPanelAPI from '../helpers/adminPanelAPI';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';

const RefundDetails = () => {
  const [refundForMail, setRefundForMail] = useState(null);
  const [searchQueryFilter, setSearchQueryFilter] = useState('');
  const { page, size } = useUrlPagination();

  const refundDetailsQuerySchema = yup.object().shape({
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date can not greter than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('To date is required')
      .test(
        'minFromDate',
        'To date can not be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.fromDate
            ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
            : true
      ),
    DateSelection: yup
      .number()
      .typeError('This field is required')
      .required('This field is required')
  });

  const { control, handleSubmit, reset } = useForm({
    resolver: yupResolver(refundDetailsQuerySchema)
  });

  const {
    mutate,
    isLoading: refundDetailsListLoading,
    data: { data: { data: refundDetailsList = {} } = {} } = {}
  } = useMutation(
    () =>
      adminPanelAPI.get(
        `/api/ManualRefund/GetManualRefundDetails?PageNumber=${page}&PageSize=${size}&${searchQueryFilter}`
      ),
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  useEffect(() => {
    !!searchQueryFilter && mutate();
  }, [page, size, mutate]);

  const { data: { data: serviceOptions = [] } = {} } = useQuery([
    '/api/ManualRefund/GetDropdownForService'
  ]);

  const { data: { data: refundDateSelectionOptions = [] } = {} } = useQuery([
    '/api/ManualRefund/DropdownForRefundDateSelection'
  ]);

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z'),
    DateSelection: 1
  };

  const searchFields = [
    {
      name: 'fromDate',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'toDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'Date Range For',
      name: 'DateSelection',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: refundDateSelectionOptions
      }
    },
    {
      label: 'Service Type',
      name: 'ServiceId',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceOptions
      }
    },
    {
      name: 'BookingOrRequestId'
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'requestcode',
      headerName: 'Booking/Request ID'
    },
    {
      field: 'bookingdate',
      headerName: 'Booking Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'servicename',
      headerName: 'Service Name'
    },
    {
      field: 'cancellationdate',
      headerName: 'Cancel Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'customername',
      headerName: 'Customer Name'
    },
    {
      field: 'phone',
      headerName: 'Contact Info'
    },
    {
      field: 'refunddate',
      headerName: 'Refund Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'paymentmethodname',
      headerName: 'Refund Method'
    },
    {
      field: 'refundamount',
      headerName: 'Refund Amount',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'supplierpenalty',
      headerName: 'Supplier Penalty',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'servicecharge',
      headerName: 'Servicer Charge',
      bodyClasses: 'text-end',
      renderCell: ({ value }) => formatNum(value)
    },
    {
      field: 'refundreason',
      headerName: 'Refund Reason'
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <PermissionWrapper componentCode={AdminComponentCode.SendEmail}>
            <div className="d-flex gap-1 justify-content-center">
              <button
                className="btn btn-warning shadow btn-xs sharp"
                title="Send Email"
                onClick={() => setRefundForMail(row)}>
                <i className="fas fa-envelope"></i>
              </button>
            </div>
          </PermissionWrapper>
        );
      }
    }
  ];

  return (
    <>
      <PageTitle activeMenu="Refund Details" motherMenu="Refund" />

      <div className="card">
        <div className="card-header d-block border-0">
          <h4 className="card-title">Refund Details</h4>
          <FilterFormBuilder
            control={control}
            handleSubmit={handleSubmit}
            reset={reset}
            show
            defaultValues={defaultValues}
            setQueryFilters={setSearchQueryFilter}
            searchFields={searchFields}
            filterButtonText="Search"
            mutate={mutate}
          />
        </div>
      </div>

      {!!searchQueryFilter && (
        <div className="card">
          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={refundDetailsList?.data}
              tableLoading={!!searchQueryFilter && refundDetailsListLoading}
            />

            <TablePagination
              totalPages={refundDetailsList?.totalPages}
              totalRecords={refundDetailsList?.totalRecords}
            />
          </div>
        </div>
      )}

      {!!refundForMail && (
        <SendRefundDetailsEmail
          open={!!refundForMail}
          handleClose={() => setRefundForMail(null)}
          refundDetails={refundForMail}
        />
      )}
    </>
  );
};

export default RefundDetails;
