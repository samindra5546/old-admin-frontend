import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
// import Select from 'react-select';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import * as yup from 'yup';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonInputFields from '../../components/common/CommonInputFields';
import ReactSelectInputController from '../../components/common/FormController/ReactSelectInputController';
import useAccessPermission from '../../hooks/useAccessPermission';
import { isEmptyObject, onChangeSelectInput } from '../../utils/commonFunc';
import styles from '../chequeManagement/common.module.css';

const VoucherType = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const voucherTypeAddSchema = yup
    .object({
      operationId: yup.string().trim().required('Operation name is required'),
      code: yup.string().trim().required('Code is required'),
      voucherName: yup.string().trim().required('Voucher name is required'),
      voucherCategoryId: yup
        .string()
        .trim()
        .required('Document Type is required')
    })
    .required();

  const { VOUCHER_TYPE, INTEGRATION_TITLE_TXT, VOUCHER_TYPE_LIST } =
    BREADCRUMB_TEXT.otaIntegration;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const headings = [
    { label: 'Operation Name', className: '', key: 'operationName' },
    { label: 'Voucher Name', className: '', key: 'voucherName' },
    { label: 'Voucher Code', className: '', key: 'code' },
    { label: 'Document Type', className: '', key: 'voucherCategoryName' }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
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

  const initialValues = {
    code: '',
    operationId: '',
    voucherName: '',
    voucherCategoryId: ''
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(voucherTypeAddSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          code: editableItem?.code,
          operationId: editableItem?.operationId,
          voucherName: editableItem?.voucherName,
          voucherCategoryId: editableItem?.voucherCategoryId
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Voucher Type
  const addVoucherEndPint = API.ADD_VOUCHER_TYPE;
  const { mutate: AddVoucher, isLoading: addVoucherInProgress } = usePost(
    addVoucherEndPint,
    onSuccess
  );

  //Update Voucher Type
  const voucherUpdateEndpoint = API.UPDATE_VOUCHER_TYPE;
  const { mutate: UpdateVoucher, isLoading: updateVoucherInProgress } = usePut(
    voucherUpdateEndpoint,
    onSuccess
  );

  //Delete Voucher Type
  const opsDeleteEndpoint = API.DEL_VOUCHER_TYPE;
  const { mutate, isLoading: Loading } = useDelete(
    opsDeleteEndpoint,
    onSuccess
  );

  const { data: { data: documentTypeList } = { data: [] } } = useGET(
    API.DOCUMENT_TYPES_DD
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      UpdateVoucher(data);
    } else {
      AddVoucher(data);
    }
  };

  // clear form data
  const fnClear = () => reset();

  const handleKeyPress = (event) => {
    const inputChar = String.fromCharCode(event.charCode);
    const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

    if (!regex.test(inputChar)) {
      event.preventDefault(); // Prevent input of other characters
    }
  };
  // Get operation dropdown list
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  const searchFields = [
    {
      label: 'Operation Name',
      name: 'operationId',
      type: 'dropdown',
      placeholder: 'Select An Operation',
      dataLabel: 'name',
      dataValue: 'id',
      options: operationDropdownList?.data,
      isSearchable: true
    },
    {
      label: 'Voucher Name',
      name: 'voucherName',
      type: 'text',
      placeholder: 'Enter Voucher Name'
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code'
    },
    {
      label: 'Document Type',
      name: 'voucherCategoryId',
      type: 'dropdown',
      placeholder: 'Select Document Type',
      dataLabel: 'name',
      dataValue: 'id',
      options: documentTypeList,
      isSearchable: true
    }
  ];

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

  // Get all voucher type list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.VOUCHER_TYPE_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={VOUCHER_TYPE} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_TYPE_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{`${isUpdating ? 'Update' : 'Add'} Voucher Type`}</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* operation */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-operationId">
                          Select Operation
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <ReactSelectInputController
                            control={control}
                            name="operationId"
                            options={OperationOptions}
                            onChange={(obj) =>
                              onChangeSelectInput({
                                obj,
                                name: 'operationId',
                                value: obj?.id,
                                setValue
                              })
                            }
                            isClearable
                          />
                        </div>
                      </div>

                      {/* voucher name */}
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-voucherName">
                          Voucher Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'voucherName'}
                            errors={errors}
                            type={'text'}
                            placeholder="New Voucher Name"
                            onKeyPress={handleKeyPress}
                          />
                        </div>
                      </div>

                      {/* code */}
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-code">
                          Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'code'}
                            type={'text'}
                            errors={errors}
                            onKeyPress={handleKeyPress}
                            placeholder="Voucher Code"
                          />
                        </div>
                      </div>

                      {/* Document type */}
                      <div className="form-group mb-2 mt-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-voucherCategoryId">
                          Select Document Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <ReactSelectInputController
                            control={control}
                            name="voucherCategoryId"
                            options={documentTypeList}
                            onChange={(obj) =>
                              onChangeSelectInput({
                                obj,
                                name: 'voucherCategoryId',
                                value: obj?.id,
                                setValue
                              })
                            }
                            isClearable
                          />
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            addVoucherInProgress ||
                            updateVoucherInProgress ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            addVoucherInProgress ||
                            updateVoucherInProgress ||
                            !isDirty
                          }>
                          Save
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

export default VoucherType;
