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
import { allowOnlyIntegerNumber, isEmptyObject } from '../../utils/commonFunc';
import { postingKeyTypes, postingKeyTypesMap } from '../../utils/constants';
import { FaEye } from 'react-icons/fa';

const VoucherCategory = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [isView, setIsView] = useState(false);
  const [currentFinancialData, setCurrentFinancialData] = useState([]);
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
    { label: 'Voucher Category Code', className: '', key: 'code' },
    { label: 'Voucher Category Name', className: '', key: 'name' },
    {
      label: 'Voucher Category Type',
      className: '',
      key: 'type',
      render: (value) => `${postingKeyTypesMap?.get(value)} - (${value})`
    },
    { label: 'From Range', className: '', key: 'fromRange' },
    { label: 'To Range', className: '', key: 'toRange' }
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
    clearErrors();
  };

  const searchFields = [
    {
      label: 'Voucher Category Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Voucher Category Code'
    },
    {
      label: 'Voucher Category Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Voucher Category Name'
    },
    {
      label: 'Voucher Category Type',
      name: 'type',
      type: 'dropdown',
      options: postingKeyTypeOptions,
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'Select Voucher Category Type'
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
        code: yup
          .string()
          .required('Voucher Category Code is required.')
          .test(
            'max-length-two',
            'Category Code length cannot be greater than 2',
            (value) => value?.length <= 2
          ),
        name: yup.string().required('Voucher Category Name is required.'),
        type: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Voucher Category Type is required'),
        fromRange: yup
          .number()
          .positive("Can't be negative")
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('From Range is required.'),
        toRange: yup
          .number()
          .positive("Can't be negative")
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('To Range is required.')
          .when('fromRange', (fromRange, schema) => {
            return fromRange !== undefined
              ? schema.moreThan(
                  fromRange,
                  'To Range must be greater than From Range'
                )
              : schema;
          })
      })
    ),
    defaultValues: {
      name: '',
      code: '',
      type: 1,
      fromRange: '',
      toRange: ''
    },
    values: !isEmptyObject(editableItem)
      ? {
          name: editableItem?.name,
          code: editableItem?.code,
          type: editableItem?.type,
          fromRange: editableItem?.fromRange?.toString(),
          toRange: editableItem?.toRange?.toString()
        }
      : {
          name: '',
          code: '',
          fromRange: '',
          toRange: '',
          type: 1
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allVoucherCategoryRefetch();
    fnClear();
  };

  //Create Voucher Category
  const {
    mutate: createVoucherCategoryMutate,
    isLoading: isCreateVoucherCategoryLoading
  } = usePost(API.create_voucher_category__api, onSuccess);

  //Update Voucher Category
  const {
    mutate: updateVoucherCategoryMutate,
    isLoading: isUpdateVoucherCategoryLoading
  } = usePut(API.update_voucher_category__api, onSuccess);

  //Delete Voucher Category
  const {
    mutate: deleteVoucherCategoryMutate,
    isLoading: isDeleteVoucherCategoryLoading
  } = useDelete(API.delete_voucher_category__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteVoucherCategoryMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    data.id = editableItem?.id;

    const payload = {
      ...data,
      fromRange: parseInt(data?.fromRange),
      toRange: parseInt(data?.toRange)
    };

    if (isUpdating) {
      updateVoucherCategoryMutate(payload);
    } else {
      createVoucherCategoryMutate(payload);
    }
  };

  // clear form data
  const fnClear = () => reset();

  //actions
  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: (item) => {
        setIsView(true);
        setCurrentFinancialData(item);
      },
      bgColor: 'btn-primary',
      tooltip: 'View'
    },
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

  // Get all Voucher Category list
  const {
    data: allVoucherCategory,
    isLoading: isAllVoucherCategoryLoading,
    refetch: allVoucherCategoryRefetch
  } = useGET(
    API.get_all_voucher_category__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={'Voucher Category'}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher Category'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allVoucherCategoryRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <>
                  <div className="d-flex justify-content-between">
                    <h3>
                      {isUpdating ? 'Update' : 'Add'} Voucher Category Info
                    </h3>
                    <div onClick={modalClose}>
                      <MdClose style={{ cursor: 'pointer' }} size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* Voucher Category Name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-name">
                          Voucher Category Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'name'}
                            type={'text'}
                            placeholder={'Enter Voucher Category Name'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Voucher Category Code */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-code">
                          Voucher Category Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'code'}
                            type={'text'}
                            placeholder={'Enter Voucher Category Code'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Voucher Category Type */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="type">
                          Voucher Category Type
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
                            getSelectedValue={(obj) =>
                              obj &&
                              setValue('type', obj?.code, { shouldDirty: true })
                            }
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.type?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* From Range */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-fromRange">
                          From Range
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            onKeyPress={allowOnlyIntegerNumber}
                            control={control}
                            name={'fromRange'}
                            type={'number'}
                            placeholder={'Enter From Range'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.fromRange?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* To Range */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-toRange">
                          To Range
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            onKeyPress={allowOnlyIntegerNumber}
                            control={control}
                            name={'toRange'}
                            type={'number'}
                            placeholder={'Enter To Range'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.toRange?.message}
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
                            isCreateVoucherCategoryLoading ||
                            isUpdateVoucherCategoryLoading ||
                            isDeleteVoucherCategoryLoading ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            isCreateVoucherCategoryLoading ||
                            isUpdateVoucherCategoryLoading ||
                            isDeleteVoucherCategoryLoading ||
                            !isDirty
                          }>
                          {isUpdating ? 'Update' : 'Save'}
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={allVoucherCategoryRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allVoucherCategory?.data}
                  isLoading={isAllVoucherCategoryLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allVoucherCategoryRefetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>

            {/*...................... Modal For View Financial Years ......................*/}
            {isView && (
              <CommonModal show={true}>
                <>
                  <div className="d-flex justify-content-between">
                    <h3>{currentFinancialData?.name}</h3>
                    <div
                      onClick={() => {
                        setIsView(false);
                        setCurrentFinancialData([]);
                      }}>
                      <MdClose style={{ cursor: 'pointer' }} size={16} />
                    </div>
                  </div>
                  <CommonTable
                    headings={[
                      {
                        label: 'Financial Year Name',
                        className: '',
                        key: 'name'
                      },
                      {
                        label: 'Last Generated Number',
                        className: '',
                        key: 'lastGeneratedNumber'
                      }
                    ]}
                    data={currentFinancialData?.financialYears || []}
                    page={0}
                    size={0}
                  />
                </>
              </CommonModal>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default VoucherCategory;

