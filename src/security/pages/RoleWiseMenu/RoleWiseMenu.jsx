import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { toast } from 'react-toastify';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import RoleWiseMenuTable from './RoleWiseMenuTable';
import useMenuLogicHandler from './useMenuLogicHandler';

const RoleWiseMenu = () => {
  const [roleId, setRoleId] = useState('');
  const [moduleId, setModuleId] = useState('');
  const [submoduleId, setSubmoduleId] = useState('');
  const { menuDispatch, menus } = useMenuLogicHandler();

  const { page, size, setPage, setSize } = useUrlPagination();

  //getting services data
  const {
    isLoading: allMenuLoading,
    refetch,
    data: allMenu = {}
  } = useQuery(
    [
      `/api/RoleWiseMenu/GetAll?RoleId=${roleId}&SubmoduleId=${submoduleId}`,
      submoduleId
    ],

    {
      enabled: !!submoduleId,
      cacheTime: 0,
      onSuccess: (res) => {
        menuDispatch({ type: 'GetAllMenu', payload: res.data });
      },
      onError: (error) => {
        notifyError(error.message);
      }
    }
  );
  // console.log(allMenu);
  //getting Roles
  const { data: { data: roles = [] } = {} } = useQuery(
    [`/api/Role/DropdownForRoles`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  //getting modules
  const { data: { data: modules = [] } = {} } = useQuery(
    [`/api/Module/DropdownForModules`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  //getting Services
  const { data: { data: services = [] } = {} } = useQuery(
    [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],

    {
      cacheTime: 0,
      enabled: !!moduleId,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  return (
    <Fragment>
      <PageTitle activeMenu="Role Wise Menu" motherMenu="User Management" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Menu Search</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" action="#" method="post">
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-roleId">
                          Role Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-roleId"
                            name="val-roleId"
                            // {...register("roleId")}
                            onChange={(e) => {
                              setRoleId(e.target.value);
                            }}
                            value={roleId}>
                            <option value={''} hidden>
                              Please select role
                            </option>
                            {roles?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-moduleId">
                          Module Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-moduleId"
                            name="val-moduleId"
                            // {...register("moduleId")}
                            onChange={(e) => {
                              setModuleId(e.target.value);
                              setSubmoduleId('');
                            }}
                            value={moduleId}>
                            <option value={''} hidden>
                              Please select module
                            </option>
                            {modules?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-serviceId">
                          Submodule Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            value={submoduleId}
                            className=" form-select"
                            id="val-serviceId"
                            name="val-serviceId"
                            // {...register("serviceId")}
                            onChange={(e) => setSubmoduleId(e.target.value)}>
                            <option value={''} hidden>
                              Please select service
                            </option>
                            {services?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {Boolean(allMenu?.data?.length) && (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Menu Table</h4>
              </div>
              <div className="card-body">
                <RoleWiseMenuTable
                  allMenu={allMenu}
                  allMenuLoading={allMenuLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  menuDispatch={menuDispatch}
                  menus={menus}
                  roleId={roleId}
                  submoduleId={submoduleId}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};

export default RoleWiseMenu;
