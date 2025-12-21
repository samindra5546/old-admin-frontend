import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { convertToTitleCase } from '../../visa/visa-utils/helperUtils';
import PushNotificationPermissionListForm from '../components/AdminPanel/PushNotificationPermissin/PushNotificationPermissionListForm';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';

export default function PushNotificationPermission() {
  const [roleId, setRoleId] = useState('');
  const [pushNotificationTypeId, setPushNotificationTypeId] = useState('');

  const notificationPermissionSchema = yup.object().shape({
    permissionList: yup.array().of(
      yup.object().shape({
        pushNotificationPermissionId: yup.number().notRequired(),
        pushNotificationTypeId: yup.number().notRequired(),
        roleId: yup.number().notRequired(),
        userId: yup.number().notRequired(),
        userName: yup.string().notRequired(),
        email: yup.string().notRequired(),
        isActive: yup.boolean().required()
      })
    )
  });

  const {
    data: { data: pushNotificatoinTypes = [] } = {},
    isLoading: pushNotificatoinTypesLoading
  } = useQuery(['/api/CommonDropdown/DropdownForPushNotificationTypes']);

  const { data: { data: roles = [] } = {}, isLoading: rolesLoading } = useQuery(
    ['/api/CommonDropdown/DropdownForRoles']
  );

  const {
    data: { data: pushNotificationPermissionList = [] } = {},
    isLoading: pushNotificationPermissinListLoading,
    refetch: pushNotificationPermissinListRefetch
  } = useQuery(
    [
      `/api/PushNotificationPermission/GetUserwisePushNotificationPermission?PushNotificationTypeId=${pushNotificationTypeId}&RoleId=${roleId}`
    ],
    {
      enabled: !!roleId && !!pushNotificationTypeId,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const {
    mutate: mutatePushNotificationPermission,
    isLoading: mutatePushNotificationPermissionLoading
  } = useAdminPanelCreate({
    endpoint:
      '/api/PushNotificationPermission/SaveUserwisePushNotificationPermission',
    onSuccess: () => {
      pushNotificationPermissinListRefetch();
    }
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useForm({
    resolver: yupResolver(notificationPermissionSchema),
    defaultValues: {
      permissionList: pushNotificationPermissionList
    },
    values: {
      permissionList: pushNotificationPermissionList
    }
  });

  function handleOnSubmit(data) {
    mutatePushNotificationPermission(data?.permissionList);
  }

  function handleReset() {
    reset({ permissionList: pushNotificationPermissionList });
  }

  const renderFormContent = () => {
    if (pushNotificationPermissionList?.length) {
      return (
        <form onSubmit={handleSubmit(handleOnSubmit)}>
          <PushNotificationPermissionListForm control={control} />
          <FormPermissionWrapper addComponentCode={AdminComponentCode.Add}>
            <div className="mt-3 text-center">
              <SimpleFormActions
                isSingleColumn
                isLoading={mutatePushNotificationPermissionLoading}
                disableActions={!isDirty}
                onFormReset={handleReset}
              />
            </div>
          </FormPermissionWrapper>
        </form>
      );
    }

    return (
      <div className="alert alert-warning mb-0" role="alert">
        <p className="m-0 fs-5">No Push Notification Permission Available.</p>
      </div>
    );
  };

  return (
    <div>
      <PageTitle
        activeMenu={'Push Notification Permission'}
        motherMenu={'Notification'}
      />

      {/* select options */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Push Notification Permission</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-xl-3">
              <div className="form-group mb-3 row">
                <label
                  className="col-form-label"
                  htmlFor="push-notification-type-input">
                  Push Notification Type
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <Select
                    inputId={'push-notification-type-input'}
                    isLoading={pushNotificatoinTypesLoading}
                    options={pushNotificatoinTypes}
                    getOptionLabel={({ name, id } = {}) =>
                      `${convertToTitleCase(name)} - ${id}`
                    }
                    getOptionValue={(option) => option?.id}
                    classNamePrefix="select"
                    placeholder={'--- Select ---'}
                    onChange={(option) => setPushNotificationTypeId(option?.id)}
                  />
                </div>
              </div>
            </div>

            <div className="col-xl-3">
              <div className="form-group mb-3 row">
                <label className="col-form-label" htmlFor="val-roleId">
                  Role<span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <Select
                    inputId={'val-roleId'}
                    isLoading={rolesLoading}
                    options={roles}
                    getOptionLabel={(option) =>
                      convertToTitleCase(option?.name)
                    }
                    getOptionValue={(option) => option?.id}
                    classNamePrefix="select"
                    placeholder={'--- Select ---'}
                    onChange={(option) => setRoleId(option?.id)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* table data */}
      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <h4 className="card-title">Push Notification Permission List</h4>
          </div>

          <div
            className={`${pushNotificationPermissionList?.length ? 'py-2' : 'py-4'} card-body`}>
            {!!pushNotificationTypeId &&
            !!roleId &&
            pushNotificationPermissinListLoading ? (
              <CustomLoading />
            ) : (
              renderFormContent()
            )}
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
}
