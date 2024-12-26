import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import * as yup from 'yup';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonInputFields from '../../components/common/CommonInputFields';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { isEmptyObject } from '../../utils/commonFunc';
import { booleanOptions } from '../../utils/constants';

const AccountCategory = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Category Code', className: '', key: 'categoryCode' },
    { label: 'Category Name', className: '', key: 'categoryName' },
    { label: 'Account No Prefix', className: '', key: 'accountNoPrefix' },
    {
      label: 'Is Required For Manual Setup',
      className: '',
      key: 'isRequiredForManualSetup',
      render: (value) => (value ? 'Yes' : 'No')
    }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(Object.keys(data)?.length > 0);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    clearErrors();
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const searchFields = [
    {
      label: 'Category Code',
      name: 'categoryCode',
      type: 'text',
      placeholder: 'Enter Category Code'
    },
    {
      label: 'Category Name',
      name: 'categoryName',
      type: 'text',
      placeholder: 'Enter Category Name'
    },
    {
      label: 'Account Prefix No',
      name: 'accountNoPrefix',
      type: 'text',
      placeholder: 'Enter Account Prefix No'
    }
  ];

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        categoryCode: yup
          .string()
          .required('Category Code is required.')
          .test(
            'max-length-one',
            'Category Code length cannot be greater than 1',
            (value) => value?.length === 1
          ),
        categoryName: yup
          .string()
          .required('Category Name is required.')
          .test(
            'max-length',
            'Category Name max length is 200',
            (value) => value?.length <= 200
          ),
        isRequiredForManualSetup: yup
          .boolean()
          .transform((value) => (value === '' ? undefined : value))
          .required('This field is required'),
        accountNoPrefix: yup.string().required('Account No Prefix is required.')
      })
    ),
    defaultValues: {
      categoryName: '',
      categoryCode: '',
      isRequiredForManualSetup: true,
      accountNoPrefix: ''
    },
    values:
      !isEmptyObject(editableItem)
        ? {
            categoryName: editableItem?.categoryName,
            categoryCode: editableItem?.categoryCode,
            isRequiredForManualSetup: editableItem?.isRequiredForManualSetup,
            accountNoPrefix: editableItem?.accountNoPrefix
          }
        : {
            categoryName: '',
            categoryCode: '',
            accountNoPrefix: '',
            isRequiredForManualSetup: true
          }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allAccountCategoryRefetch();
    fnClear();
  };

  //Create Account Category
  const {
    mutate: createAccountCategoryMutate,
    isLoading: isCreateAccountCategoryLoading
  } = usePost(API.create_account_category__api, onSuccess);

  //Update Account Category
  const {
    mutate: updateAccountCategoryMutate,
    isLoading: isUpdateAccountCategoryLoading
  } = usePut(API.update_account_category__api, onSuccess);

  //Delete Account Category
  const {
    mutate: deleteAccountCategoryMutate,
    isLoading: isDeleteAccountCategoryLoading
  } = useDelete(API.delete_account_category__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteAccountCategoryMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      updateAccountCategoryMutate(data);
    } else {
      createAccountCategoryMutate(data);
    }
  };

  // clear form data
  const fnClear = () => reset();

  //actions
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

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all Account Category list
  const {
    data: allAccountCategoryData,
    isLoading: isAllAccountCategoryLoading,
    refetch: allAccountCategoryRefetch
  } = useGET(
    API.get_all_account_category__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={'Account Category'}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Account Category'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allAccountCategoryRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>
                      {isUpdating ? 'Update' : 'Add'} Account Category Info
                    </h3>
                    <div onClick={modalClose}>
                      <MdClose style={{ cursor: 'pointer' }} size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* Category Name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-name">
                          Category Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'categoryName'}
                            type={'text'}
                            placeholder={'Enter Category Name'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.categoryName?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Category Code */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-categoryCode">
                          Category Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'categoryCode'}
                            type={'text'}
                            placeholder={'Enter Category Code'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.categoryCode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Manual Setup */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="type">
                          Is Manual Setup
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'isRequiredForManualSetup'}
                            type={'dropdown'}
                            options={booleanOptions()}
                            dataValue="code"
                            dataLabel="name"
                            placeholder={'Select a value'}
                            getSelectedValue={(obj) =>
                              obj &&
                              setValue('isRequiredForManualSetup', obj?.code, {
                                shouldDirty: true
                              })
                            }
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isRequiredForManualSetup?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Account No Prefix */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-name">
                          Account No Prefix
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'accountNoPrefix'}
                            type={'text'}
                            placeholder={'Enter Category Name'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.accountNoPrefix?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            isCreateAccountCategoryLoading ||
                            isUpdateAccountCategoryLoading ||
                            isDeleteAccountCategoryLoading ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            isCreateAccountCategoryLoading ||
                            isUpdateAccountCategoryLoading ||
                            isDeleteAccountCategoryLoading ||
                            !isDirty
                          }>
                          {isUpdating ? 'Update' : 'Save'}
                        </button>
                      </div>
                    </>{' '}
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
                refetch={allAccountCategoryRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allAccountCategoryData?.data}
                  isLoading={isAllAccountCategoryLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allAccountCategoryRefetch}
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

export default AccountCategory;
