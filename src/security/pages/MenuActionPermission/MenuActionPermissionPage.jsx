import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import ReactSelectInput from '../../../common/components/CustomInputComponents/ReactSelectInput';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import MenuActionListForm from '../../components/MenuActionPermission/MenuActionListForm';
import useSecurityCreate from './../../hooks/useSecurityCreate';

const MenuActionPermissionPage = () => {
  const [roleId, setRoleId] = useState('');
  const [moduleId, setModuleId] = useState('');
  const [submoduleId, setSubmoduleId] = useState('');

  const { data: { data: roles = [] } = {}, isLoading: roleLoading } = useQuery([
    `/api/Role/DropdownForRoles`
  ]);

  //getting modules
  const { data: { data: modules = [] } = {}, isLoading: moduleLoading } =
    useQuery([`/api/Module/DropdownForModules`]);

  //getting Services
  const { data: { data: submodules = [] } = {}, isLoading: submoduleLoading } =
    useQuery(
      [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],
      {
        enabled: !!moduleId
      }
    );

  //getting menu list
  const {
    data: { data: menuList = [] } = {},
    refetch: menuListRefetch,
    isLoading: menuListLoadding
  } = useQuery(
    [
      `api/RolewiseMenuActionPermission/GetAllRolewiseMenuActionPermission?RoleId=${roleId}&SubModuleId=${submoduleId}`
    ],
    {
      cacheTime: 0,
      enabled: !!roleId && !!submoduleId,
      onError: () => {
        notifyError('No menu action found!');
      }
    }
  );

  // schema validation
  const menuActionPermissionSchema = yup.object().shape({
    permissionList: yup.array().of(
      yup.object().shape({
        menuId: yup.number().notRequired(),
        roleId: yup.number().notRequired(),
        subModuleId: yup.number().notRequired(),
        menuName: yup.string().notRequired(),
        menuActionPermissions: yup.array().of(
          yup.object().shape({
            rolewiseMenuActionPermissionId: yup.number().notRequired(),
            hasPermission: yup.boolean().required(),
            createdBy: yup.number().notRequired(),
            createdDate: yup.date().notRequired(),
            id: yup.number().notRequired(),
            menuId: yup.number().notRequired(),
            name: yup.string().notRequired(),
            apiRoute: yup.string().notRequired()
          })
        )
      })
    )
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useForm({
    resolver: yupResolver(menuActionPermissionSchema),
    defaultValues: {
      permissionList: menuList
    },
    values: {
      permissionList: menuList
    }
  });

  const {
    mutate: mutateMenuPermission,
    isLoading: mutateMenuPermissionLoading
  } = useSecurityCreate({
    endpoint: '/api/RolewiseMenuActionPermission/Add',
    onSuccess: () => {
      menuListRefetch();
    }
  });

  const handleReset = () => reset({ permissionList: menuList });
  const handleFormSubmit = (data) => {
    mutateMenuPermission(data?.permissionList);
  };

  const renderElement = () => {
    if (!!roleId && !!moduleId && !!submoduleId && menuListLoadding) {
      return <CustomLoading />;
    }

    if (menuList?.length) {
      return (
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <MenuActionListForm control={control} />
          <div className="mt-3 text-center">
            <SimpleFormActions
              isSingleColumn
              isLoading={mutateMenuPermissionLoading}
              disableActions={!isDirty}
              onFormReset={handleReset}
            />
          </div>
        </form>
      );
    }
    return (
      <div className="alert alert-warning mb-0" role="alert">
        <p className="m-0 fs-5">No menu actions available.</p>
      </div>
    );
  };

  return (
    <div>
      <PageTitle
        activeMenu={'Menu Action Permission'}
        motherMenu={'Role Management'}
      />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Menu Search</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-xl-3">
              <div className="form-group mb-3 row">
                <label className="col-form-label" htmlFor="input-roleId">
                  Role <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <ReactSelectInput
                    id="roleId"
                    options={roles}
                    isLoading={roleLoading}
                    value={roleId}
                    onChange={(value) => {
                      setRoleId(value);
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="col-xl-3">
              <div className="form-group mb-3">
                <label className="col-form-label" htmlFor="input-moduleId">
                  Module Name <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <ReactSelectInput
                    id="moduleId"
                    options={modules}
                    readOnly={!roleId}
                    isLoading={roleId && moduleLoading}
                    value={moduleId}
                    onChange={(value) => {
                      setModuleId(value);
                      setSubmoduleId('');
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="col-xl-3">
              <div className="form-group mb-3 ">
                <label className="col-form-label" htmlFor="input-subModuleId">
                  Submodule Name <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <ReactSelectInput
                    id="subModuleId"
                    options={submodules}
                    readOnly={!moduleId}
                    isLoading={moduleId && submoduleLoading}
                    value={submoduleId}
                    onChange={(value) => {
                      setSubmoduleId(value);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-block">
          <h4 className="card-title">Menu Action Permission</h4>
        </div>

        <div className={`${menuList?.length ? 'py-2' : 'py-4'} card-body`}>
          {renderElement()}
        </div>
      </div>
    </div>
  );
};

export default MenuActionPermissionPage;
