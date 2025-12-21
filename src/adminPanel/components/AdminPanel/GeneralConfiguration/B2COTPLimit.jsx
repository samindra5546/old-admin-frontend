import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SwitchInputController from '../../../../common/components/FormComponents/SwitchInputController';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { AdminComponentCode } from '../../../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import CustomLoading from '../../../../shared/components/CustomLoading';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { validateNumber } from '../../../../utilities/validationUtils';
import useAdminPanelUpdate from '../../../hooks/useAdminPanelUpdate';

const B2COTPLimit = () => {
  const [otpId, setOtpId] = useState(null);
  const [show, setShow] = useState(false);

  const schema = yup.object().shape({
    notificationAreaId: validateNumber().required(
      'Notification Area is required'
    ),
    maxAttempts: validateNumber()
      .integer('Please input only decimal value')
      .required('Max Attempts is required')
      .min(1, 'Max Attempts must be greater than 0'),
    attemtResetTime: validateNumber()
      .integer('Please input only decimal value')
      .required('Attempt Reset Time is required')
      .min(1, 'Attempt Reset Time must be greater than 0'),
    resetIntervalMinutes: validateNumber()
      .integer('Please input only decimal value')
      .required('Reset Interval Minutes is required')
      .min(1, 'Reset Interval Minutes must be greater than 0')
  });

  const { setValue, control, handleSubmit, reset, clearErrors } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const { data: { data: notificationArea = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForNotificationArea`
  ]);

  const {
    data: { data: allData = {} } = {},
    isLoading: allOrganizationSupplierLoading,
    refetch: allDataRefetch
  } = useQuery([
    `/api/GeneralConfiguration/GetOtpLimitsConfiguration?PageNumber=${1}&PageSize=${10000}`
  ]);

  const { isLoading: singleDataLoading, refetch: singleDataRefetch } = useQuery(
    [`/api/GeneralConfiguration/GetOtpLimitsConfigById?id=${otpId}`],
    {
      enabled: !!otpId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  const { mutate, isLoading: updateLoading } = useAdminPanelUpdate({
    endpoint: '/api/GeneralConfiguration/UpdateOtpLimitsConfig',
    onSuccess: () => {
      allDataRefetch();
      setShow(false);
      reset();
      setOtpId(null);
    }
  });

  const setFormValues = (data) => {
    clearErrors();
    setValue('notificationAreaId', parseFloat(data?.notificationAreaId));
    setValue('maxAttempts', parseFloat(data?.maxAttempts));
    setValue('attemtResetTime', parseFloat(data?.attemtResetTime));
    setValue('resetIntervalMinutes', parseFloat(data?.resetIntervalMinutes));
    setValue('isActive', data?.isActive);
  };

  const openModal = () => {
    setShow(true);
  };

  const handleClose = () => {
    setShow(false);
    setOtpId(null);
  };
  const onSubmit = (data) => {
    mutate({ id: otpId, ...data });
  };

  const formInputs = [
    {
      name: 'notificationAreaId',
      label: 'Notification Area',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: notificationArea
      }
    },
    {
      name: 'maxAttempts',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'attemtResetTime',
      label: 'Attempt Reset Time',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'resetIntervalMinutes',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'isActive',
      controller: SwitchInputController,
      required: true
    }
  ];

  const columns = [
    {
      field: 'notificationAreaName',
      renderCell: ({ value }) => {
        return convertToTitleCase(value);
      }
    },
    {
      field: 'lastUpdatedBy'
    },
    {
      field: 'maxAttempts'
    },
    {
      field: 'attemtResetTime',
      headerName: 'Attempt Reset Time'
    },
    {
      field: 'resetIntervalMinutes'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      bodyClasses: 'text-center ',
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
      field: 'action',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                // disabled={organizationIdForUpdate?.id === row?.id}
                onClick={() => {
                  openModal();
                  setOtpId(row?.id);
                }}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">B2C OTP Limit</h4>
            </div>
            <div className="card-body">
              <SimpleTableBuilder
                data={allData?.data}
                columns={columns}
                isLoading={allOrganizationSupplierLoading}
              />
            </div>
          </div>
        </div>
      </div>{' '}
      <Modal
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
        centered
        size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Update B2C OTP Limit</Modal.Title>
        </Modal.Header>
        <Modal.Body className="py-3">
          {singleDataLoading ? (
            <CustomLoading fullscreen={false} />
          ) : (
            <div className="form-validation">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div
                  className={`form-group row row-cols-1 row-cols-md-1 row-cols-lg-2 `}>
                  {formInputs?.map(
                    ({
                      name = '',
                      label = '',
                      required = false,
                      controller: InputController = TextInputController,
                      inputProps = {}
                    }) => {
                      return (
                        <div className="col form-group mb-3 row" key={name}>
                          <div className="col-xl-4">
                            <FormInputLabel
                              label={label || convertToTitleCase(name)}
                              inputName={name}
                              required={required}
                            />
                          </div>
                          <div className="col-xl-8">
                            <InputController
                              control={control}
                              name={name}
                              {...inputProps}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
                <SimpleFormActions
                  onFormReset={() => {
                    handleClose();
                  }}
                  onUpdateReset={() => singleDataRefetch()}
                  isUpdating={true}
                  isLoading={updateLoading}
                />
              </form>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default B2COTPLimit;
