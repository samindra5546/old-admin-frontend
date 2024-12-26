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
import {
  booleanOptions,
  postingKeyTypes,
  postingKeyTypesMap
} from '../../utils/constants';
// import styles from './common.module.css';

const PostingKey = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const postingKeyTypeOptions =
    Object.entries(postingKeyTypes || {})?.map((pk) => ({
      name: pk?.[0],
      code: pk?.[1]
    })) || [];

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Posting Key Code', className: '', key: 'code' },
    { label: 'Posting Key Name', className: '', key: 'name' },
    {
      label: 'Is SPGL',
      className: '',
      key: 'isSPGL',
      render: (value) => (value ? 'Yes' : 'No')
    },
    {
      label: 'Is Debit',
      className: '',
      key: 'isDebit',
      render: (value) => (value ? 'Yes' : 'No')
    },
    {
      label: 'Posting Key Type',
      className: '',
      key: 'type',
      render: (value) => `${postingKeyTypesMap?.get(value)} - (${value})`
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
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const searchFields = [
    {
      label: 'Posting Key Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Posting Key Code'
    },
    {
      label: 'Posting Key Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Posting Key Name'
    },
    {
      label: 'Is SPGL',
      name: 'isSPGL',
      type: 'dropdown',
      options: booleanOptions(),
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'Select your value'
    },
    {
      label: 'Is Debit',
      name: 'isDebit',
      type: 'dropdown',
      options: booleanOptions(),
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'Select your value'
    },
    {
      label: 'Posting Key Type',
      name: 'type',
      type: 'dropdown',
      options: postingKeyTypeOptions,
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'Select Posting Key Type'
    }
  ];

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        name: yup.string().required('Posting Key Name is required.'),
        code: yup.string().required('Posting Key Code is required.'),
        isSPGL: yup
          .boolean()
          .transform((value) => (value === '' ? undefined : value))
          .required('SPGL is required'),
        isDebit: yup
          .boolean()
          .transform((value) => (value === '' ? undefined : value))
          .required('Is Debit is required'),
        type: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Posting Key Type is required')
      })
    ),
    defaultValues: {
      name: '',
      code: '',
      isSPGL: true,
      isDebit: true,
      type: 1
    },
    values:
      Object.keys(editableItem)?.length > 0
        ? {
            name: editableItem?.name,
            code: editableItem?.code,
            isSPGL: editableItem?.isSPGL,
            isDebit: editableItem?.isDebit,
            type: editableItem?.type
          }
        : {
            name: '',
            code: '',
            isSPGL: true,
            isDebit: true,
            type: 1
          }
  });

  // get selected values
  const getSelectedValuesForIsSPGL = (obj) => {
    if (!obj) return;
    setValue('isSPGL', obj?.code, { shouldDirty: true });
  };
  const getSelectedValuesForIsDebit = (obj) => {
    if (!obj) return;
    setValue('isDebit', obj?.code, { shouldDirty: true });
  };
  const getSelectedValuesForPostingKeyType = (obj) => {
    if (!obj) return;
    setValue('type', obj?.code, { shouldDirty: true });
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allPostingKeyRefetch();
    fnClear();
  };

  //Create Posting Key
  const {
    mutate: createPostingKeyMutate,
    isLoading: isCreatePostingKeyLoading
  } = usePost(API.create_posting_key__api, onSuccess);

  //Update Posting Key
  const {
    mutate: updatePostingKeyMutate,
    isLoading: isUpdatePostingKeyLoading
  } = usePut(API.update_posting_key__api, onSuccess);

  //Delete Posting Key
  const {
    mutate: deletePostingKeyMutate,
    isLoading: isDeletePostingKeyLoading
  } = useDelete(API.delete_posting_key__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deletePostingKeyMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      updatePostingKeyMutate(data);
    } else {
      createPostingKeyMutate(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('name', editableItem?.name, { shouldDirty: true });
      setValue('code', editableItem?.code, { shouldDirty: true });
      setValue('isSPGL', editableItem?.isSPGL, { shouldDirty: true });
      setValue('isDebit', editableItem?.isDebit, { shouldDirty: true });
      setValue('type', editableItem?.type, { shouldDirty: true });
    } else {
      reset();
    }
  };

  const handleKeyPress = (event) => {
    const inputChar = String.fromCharCode(event.charCode);
    const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

    if (!regex.test(inputChar)) {
      event.preventDefault(); // Prevent input of other characters
    }
  };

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

  // Get all Posting Key list
  const {
    data: allPostingKeyData,
    isLoading: isAllPostingKeyLoading,
    refetch: allPostingKeyRefetch
  } = useGET(
    API.get_all_posting_key__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={'Posting Key'} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Posting Keys'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allPostingKeyRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? 'Update' : 'Add'} Posting Key Info</h3>
                    <div
                      onClick={modalClose}
                      // className={styles.hoverEffectPointer}
                    >
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* Post-key Name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-name">
                          Post Key Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'name'}
                            type={'text'}
                            placeholder={'Enter posting key name'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Post-key Code */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-code">
                          Post Key Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'code'}
                            type={'text'}
                            placeholder={'Enter posting key code'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Is SPGL */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="isSPGL">
                          Is SPGL
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'isSPGL'}
                            type={'dropdown'}
                            options={booleanOptions()}
                            dataValue="code"
                            dataLabel="name"
                            placeholder={'Select a value'}
                            getSelectedValue={getSelectedValuesForIsSPGL}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isSPGL?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Is Debit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="isDebit">
                          Is Debit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'isDebit'}
                            type={'dropdown'}
                            options={booleanOptions()}
                            dataValue="code"
                            dataLabel="name"
                            placeholder={'Select a value'}
                            shouldDirty={true}
                            getSelectedValue={getSelectedValuesForIsDebit}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isDebit?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Post-key Type */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="type">
                          Key For
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'type'}
                            type={'dropdown'}
                            options={postingKeyTypeOptions}
                            dataValue="code"
                            dataLabel="name"
                            placeholder={'Select a value'}
                            getSelectedValue={
                              getSelectedValuesForPostingKeyType
                            }
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.type?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            isCreatePostingKeyLoading ||
                            isUpdatePostingKeyLoading ||
                            isDeletePostingKeyLoading ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            isCreatePostingKeyLoading ||
                            isUpdatePostingKeyLoading ||
                            isDeletePostingKeyLoading ||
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
                refetch={allPostingKeyRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allPostingKeyData?.data}
                  isLoading={isAllPostingKeyLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allPostingKeyRefetch}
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

export default PostingKey;
