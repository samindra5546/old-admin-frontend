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

const GroupWiseSupplierCodeRange = () => {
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
    { label: 'Group', className: '', key: 'group' },
    { label: 'From Range', className: '', key: 'from' },
    { label: 'To Range', className: '', key: 'to' }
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
      label: 'Group',
      name: 'group',
      type: 'text',
      placeholder: 'Enter Group'
    }
  ];

  const {
    handleSubmit,
    reset,
    control,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        group: yup
          .string()
          .required('Group is required.')
          .test(
            'max-length-two',
            'group length cannot be greater than 200 Character',
            (value) => value?.length <= 200
          ),
        from: yup
          .number()
          .positive("Can't be negative")
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('From Range is required.'),
        to: yup
          .number()
          .positive("Can't be negative")
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('To Range is required.')
          .when('from', (from, schema) => {
            return from !== undefined
              ? schema.moreThan(
                  from,
                  'To Range must be greater than From Range'
                )
              : schema;
          })
      })
    ),
    defaultValues: {
      group: '',
      from: '',
      to: ''
    },
    values: !isEmptyObject(editableItem)
      ? {
          group: editableItem?.group,
          from: editableItem?.from?.toString(),
          to: editableItem?.to?.toString()
        }
      : {
          group: '',
          from: '',
          to: ''
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allSupplierCodeRangeRefetch();
    fnClear();
  };

  //Create Supplier Code Range
  const {
    mutate: createSupplierCodeRangeMutate,
    isLoading: isCreateSupplierCodeRangeLoading
  } = usePost(API.create_group_wise_supplier_code_range__api, onSuccess);

  //Update Supplier Code Range
  const {
    mutate: updateSupplierCodeRangeMutate,
    isLoading: isUpdateSupplierCodeRangeLoading
  } = usePut(API.update_group_wise_supplier_code_range__api, onSuccess);

  //Delete Supplier Code Range
  const {
    mutate: deleteSupplierCodeRangeMutate,
    isLoading: isDeleteSupplierCodeRangeLoading
  } = useDelete(API.delete_group_wise_supplier_code_range__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteSupplierCodeRangeMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    data.id = editableItem?.id;

    const payload = {
      ...data,
      from: parseInt(data?.from),
      to: parseInt(data?.to)
    };

    if (isUpdating) {
      updateSupplierCodeRangeMutate(payload);
    } else {
      createSupplierCodeRangeMutate(payload);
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

  // Get all Supplier Code Range list
  const {
    data: allSupplierCodeRangeData,
    isLoading: isAllSupplierCodeRangeLoading,
    refetch: allSupplierCodeRangeRefetch
  } = useGET(
    API.get_all_group_wise_supplier_code_range__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={'Supplier Code Range'}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Supplier Code Range'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allSupplierCodeRangeRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? 'Update' : 'Add'} Supplier Code Range</h3>
                    <div onClick={modalClose}>
                      <MdClose style={{ cursor: 'pointer' }} size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* Group */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-group">
                          Group
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'group'}
                            type={'text'}
                            placeholder={'Enter Group'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.group?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* From Range */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-from">
                          From Range
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            onKeyPress={allowOnlyIntegerNumber}
                            control={control}
                            name={'from'}
                            type={'number'}
                            placeholder={'Enter From Range'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.from?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* To Range */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-to">
                          To Range
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            onKeyPress={allowOnlyIntegerNumber}
                            control={control}
                            name={'to'}
                            type={'number'}
                            placeholder={'Enter To Range'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.to?.message}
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
                            isCreateSupplierCodeRangeLoading ||
                            isUpdateSupplierCodeRangeLoading ||
                            isDeleteSupplierCodeRangeLoading ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            isCreateSupplierCodeRangeLoading ||
                            isUpdateSupplierCodeRangeLoading ||
                            isDeleteSupplierCodeRangeLoading ||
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
                refetch={allSupplierCodeRangeRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allSupplierCodeRangeData?.data}
                  isLoading={isAllSupplierCodeRangeLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allSupplierCodeRangeRefetch}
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

export default GroupWiseSupplierCodeRange;
