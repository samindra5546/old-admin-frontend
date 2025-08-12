import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import GatewayChannelModal from '../components/AdminPanel/GatewayChannelModal';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const GatewayChannel = () => {
  const [gatewayChannelId, setGatewayChannelId] = useState('');
  const inputFormRef = useRef(null);
  const [show, setShow] = useState(false);

  const handleClose = () => {
    handleFormReset();
    setShow(false);
  };
  const handleShow = () => setShow(true);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //getting all data
  const {
    isLoading: gatewayChannelLoading,
    data: { data: allGatewayChannel = {} } = {},
    refetch: allGatewayChannelRefetch
  } = useQuery(
    [
      `/api/GatewayChannel/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting Single Data
  const { refetch: gatewayChannelRefetch, isLoading: singleChannelLoading } =
    useQuery(
      [`/api/GatewayChannel/Get/${gatewayChannelId}`],

      {
        enabled: !!gatewayChannelId,
        cacheTime: 0,
        onSuccess: ({ data }) => {
          setFormValues(data);
        },
        onError: (response) => {
          setGatewayChannelId('');
          handleOnErrorValidationMessage(response);
        }
      }
    );

  const { data: { data: gatewayChannels = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForPaymentGatewayChannels`
  ]);

  // PUT mutation
  const { mutate: channelUpdateMutate, isLoading: channelUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/GatewayChannel/Update',
      onSuccess: () => {
        gatewayChannelRefetch();
        allGatewayChannelRefetch();
        setShow(false);
      }
    });

  const channelSchema = yup
    .object()
    .shape({
      gatewayChargeRate: yup
        .string()
        .test(
          'chargeRateGateway',
          'Gateway charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Gateway charge rate is required'),
      convenienceChargeRate: yup
        .string()
        .test(
          'chargeRateConvenience',
          'Convenience charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Convenience charge rate is required')
    })
    .required();

  // Module submit form
  const { handleSubmit, setValue, reset, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(channelSchema)
  });

  const onSubmit = (data) => {
    channelUpdateMutate({ id: gatewayChannelId, ...data });
  };

  const setFormValues = (data) => {
    reset();
    setGatewayChannelId(data?.id);
    setValue('paymentGatewayChannel', data?.paymentGatewayChannel);
    setValue('code', data?.code);
    setValue('gatewayChargeRate', data?.gatewayChargeRate);
    setValue('convenienceChargeRate', data?.convenienceChargeRate);
    setValue('isPciDssEnabled', data?.isPciDssEnabled);
  };

  const formInputs = [
    {
      name: 'paymentGatewayChannel',
      label: 'Gateway Channel',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        readOnly: !!gatewayChannelId,
        options: gatewayChannels?.map((cs) => {
          return {
            id: cs?.id,
            name: cs?.name
          };
        })
      }
    },
    {
      name: 'code',
      required: true,
      inputProps: {
        readOnly: !!gatewayChannelId
      }
    },
    {
      name: 'gatewayChargeRate',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'convenienceChargeRate',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      controller: SwitchInputController,
      name: 'isPciDssEnabled',
      label: "PCI DSS Enabled?",
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  const handleFormReset = () => {
    reset();
    setGatewayChannelId(null);
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'paymentGatewayChannel',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'code'
    },
    {
      field: 'gatewayChargeRate'
    },
    {
      field: 'convenienceChargeRate'
    },
    {
      field: 'isPciDssEnabled',
      renderCell: ({ value }) => (value ? 'Yes' : 'No')
    },
    {
      filed: 'Action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <PermissionWrapper componentCode={AdminComponentCode?.Update}>
          <div className="d-flex gap-1 justify-content-center">
            <button
              onClick={() => {
                setGatewayChannelId(row?.id);
                handleShow();
              }}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </div>
        </PermissionWrapper>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Gateway Channel" motherMenu="Configuration" />

      <PermissionWrapper componentCode={AdminComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Gateway Channel List</h4>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={allGatewayChannel?.data}
                  tableLoading={gatewayChannelLoading}
                />

                <TablePagination
                  totalPages={allGatewayChannel?.totalPages}
                  totalRecords={allGatewayChannel?.totalRecords}
                />
              </div>
            </div>
          </div>
        </div>
      </PermissionWrapper>

      <FormPermissionWrapper
        updateComponentCode={AdminComponentCode?.updateComponentCode}>
        <GatewayChannelModal
          show={show}
          handleClose={handleClose}
          setFormValues={setFormValues}
          dataLoading={singleChannelLoading}
          updateLoading={channelUpdateLoading}
          refetch={gatewayChannelRefetch}
          handleFormReset={handleFormReset}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          control={control}
          filterFromInputs={formInputs}
        />
      </FormPermissionWrapper>
    </Fragment>
  );
};

export default GatewayChannel;
