import React, { useState } from 'react';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';
import { useUserContext } from '../../../context/UserProvider';
import CommonModal from '../../components/common/CommonModal';

//Requisition
import RequisitionUseGet from '../../../requisition/hooks/useGet';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import useAccessPermission from '../../hooks/useAccessPermission';
import styles from '../chequeManagement/common.module.css';
import useExcelDownload from '../../hooks/use-download-excel';

const UserBranch = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { USER_BRANCH_LIST, USER_BRANCH, CONFIG_TITLE_TXT } =
    BREADCRUMB_TEXT.config;
  const { userData } = useUserContext();
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleExport = () => {
    const fileName = 'User Branches';
    downloadExcel(API.USER_BRANCH_EXPORT, searchValues, fileName);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  //Delete Map
  const userBranchDeleteEndpoint = API.DEL_USER_BRANCH_LIST;
  const { mutate: DeleteAccount } = useDelete(
    userBranchDeleteEndpoint,
    onSuccess
  );

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    handleReset();
  };

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteAccount(id);
        }
      });
    }
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get user branch list
  const { data, isLoading, refetch } = useGET(
    API.USER_BRANCH_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all branch dropdown list
  const { data: branchDropdown } = useGET(
    `${API.GetBranchesByCompanyId}?includeHeadOffice=true&IsActive=true`
  );
  const branches = branchDropdown?.data;

  // Get all user dropdown list
  const { data: userDropdown } = RequisitionUseGet({
    apiEndpoint: API.GetDropdownForUsers
  });

  const users = userDropdown?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const UserBranchUpdateMapSchema = yup
    .object({
      userId: yup.string().trim().required('User is required'),
      branchId: yup.string().trim().required('Branch is required')
    })
    .required();

  const userSchema = yup.object().shape({
    value: yup.number().min(1).required('Please select user')
  });

  const UserBranchMapSchema = yup
    .object({
      userId: yup
        .array()
        .of(userSchema)
        .min(1, 'At least one User is required')
        .required('User is required'),
      branchId: yup.string().trim().required('Branch is required')
    })
    .required();

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(UserBranchMapSchema),
    defaultValues: {
      userId: [],
      branchId: null
    }
  });

  const handleReset = () => {
    reset();
  };

  //Create Bank
  const addEndPint = API.ADD_USER_BRANCH_LIST;
  const { mutate: CreateMap, isLoading: mapCreationInProgress } = usePost(
    addEndPint,
    onSuccess
  );

  //Update Map
  const mapUpdateEndpoint = API.UPDATE_USER_BRANCH_LIST;
  const { mutate: UpdateMap, isLoading: updateMapInProgress } = usePut(
    mapUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      UpdateMap(data);
    } else {
      const payload = data?.userId?.map((user) => ({
        branchId: parseInt(data?.branchId),
        userId: parseInt(user?.id)
      }));

      CreateMap(payload);
    }
  };

  const {
    handleSubmit: submitUpdate,
    control: updateControl,
    setValue: updateSetVal,
    formState: { errors: updateError, isDirty: updateIsDirty }
  } = useForm({
    resolver: yupResolver(UserBranchUpdateMapSchema),
    defaultValues: {
      userId: [],
      branchId: null
    },
    values: {
      userId: editableItem?.userId,
      branchId: editableItem?.branchId
    }
  });

  const handleEdit = (data) => {
    setEditableItem({
      userId: data?.userId,
      branchId: data?.branchId,
      id: data?.id
    });
    updateSetVal('userId', data?.userId, { shouldDirty: true });
    updateSetVal('branchId', data?.branchId, { shouldDirty: true });
    setIsUpdating(true);
  };

  const headings = [
    { label: 'User Name', className: '', key: 'userName' },
    { label: 'User Email', className: '', key: 'userEmail' },
    { label: 'Branch Name', className: '', key: 'branchName' }
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const searchFields = [
    {
      label: 'Branch Name',
      placeholder: 'Choose a Branch',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'BranchId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: branches,
      isSearchable: true
    },
    {
      label: 'User Name',
      placeholder: 'Enter User',
      dataLabel: 'label',
      dataValue: 'value',
      name: 'UserId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK_BRANCH,
      options: users,
      isSearchable: true
    }
  ];

  return (
    <>
      <PageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={USER_BRANCH} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={USER_BRANCH_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              // enableExport={hasDownloadPermission}
              enableExport={true}
              handleExport={handleExport}
            />

            {/*...................... Modal for Create Form ......................*/}
            {isAdd && hasAddPermission && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Add Map for User & Branch</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row p-0 m-0">
                      <div className="col-xs-12">
                        <div className="">
                          <div className="form-group mb-2 row">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-branchId">
                              Select Branch
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name="branchId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedBankBranch = branches?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-branchId"
                                      options={branches}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedBankBranch ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Branch"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.branchId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="form-group row mb-3">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-userId">
                              Select Users
                              <span className="text-danger">&nbsp;*</span>
                            </label>

                            <div className="col-lg-12">
                              <Controller
                                className="form-control"
                                style={{
                                  border: '1px solid #FFFFFF'
                                }}
                                name="userId"
                                control={control}
                                render={({ field }) => (
                                  <Select
                                    className="fs-5"
                                    placeholder={`Select Users`}
                                    closeMenuOnSelect={false}
                                    isMulti={true}
                                    options={users}
                                    {...field}
                                  />
                                )}
                              />
                              {errors?.['userId'] && (
                                <p className="text-danger m-0">
                                  Please Select At Least One User
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="d-flex justify-content-end gap-3 mt-4">
                            <button
                              type="reset"
                              className="btn btn-danger"
                              onClick={handleReset}
                              disabled={mapCreationInProgress || !isDirty}>
                              Reset
                            </button>

                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={mapCreationInProgress || !isDirty}>
                              Save
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </CommonModal>
            )}

            {/*...................... Modal for Update Form ......................*/}
            {isUpdating && hasUpdatePermission && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Update Map for User & Branch</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={submitUpdate(onSubmit)}>
                    <div className="row p-0 m-0">
                      <div className="col-xs-12">
                        <div className="">
                          <div className="form-group mb-2 row">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-branchId">
                              Select Branch
                              <span className="text-danger">&nbsp;*</span>
                            </label>

                            <div className="col-lg-12">
                              <Controller
                                control={updateControl}
                                name="branchId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedBankBranch = branches?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-branchId"
                                      options={branches}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedBankBranch ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Branch"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {updateError && (
                                <p className="text-danger m-0">
                                  {updateError.branchId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="form-group mb-2 row">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-userId">
                              Select User
                              <span className="text-danger">&nbsp;*</span>
                            </label>

                            <div className="col-lg-12">
                              <Controller
                                control={updateControl}
                                name="userId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedUser = users?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-userId"
                                      options={users}
                                      getOptionLabel={(option) => option?.label}
                                      getOptionValue={(option) => option?.value}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedUser ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Branch"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {updateError && (
                                <p className="text-danger m-0">
                                  {updateError.userId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="d-flex justify-content-end gap-3 mt-4">
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateMapInProgress || !updateIsDirty}>
                              Update
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  isActionSticky
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserBranch;

