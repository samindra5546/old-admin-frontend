import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import * as yup from 'yup';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
// import CommonInputFields from '../../components/common/CommonInputFields';
// import CommonTooltip from '../../components/common/CommonTooltip';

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

const VoucherParticulars = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const voucherParticularAddSchema = yup
    .object({
      code: yup.string().trim().required('Code is required'),
      name: yup.string().trim().required('Name is required'),
      particularType: yup
        .string()
        .trim()
        .required('Particular type is required')
    })
    .required();

  const { VOUCHER_PARTICULAR, INTEGRATION_TITLE_TXT, VOUCHER_PARTICULAR_LIST } =
    BREADCRUMB_TEXT.otaIntegration;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const headings = [
    { label: 'Name', className: '', key: 'name' },
    { label: 'Code', className: '', key: 'code' },
    { label: 'Particular Type', className: '', key: 'particularTypeName' }
    // {
    //   label: 'Supplier Wise',
    //   className: '',
    //   key: 'isSupplierWise',
    //   render: (value) => {
    //     if (value === false) {
    //       return (
    //         <div className="text-center">
    //           <CommonTooltip text="No" placement="top">
    //             ❌
    //           </CommonTooltip>
    //         </div>
    //       );
    //     } else {
    //       return (
    //         <div className="text-center">
    //           <CommonTooltip text="Yes" placement="top">
    //             ✔️
    //           </CommonTooltip>{' '}
    //         </div>
    //       );
    //     }
    //   }
    // }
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
    name: '',
    particularType: ''
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(voucherParticularAddSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          name: editableItem?.name,
          code: editableItem?.code,
          particularType: editableItem?.particularType
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Operation
  const addParticularEndPint = API.ADD_VOUCHER_PARTICULAR;
  const { mutate: AddVoucherType, isLoading: addParticularInProgress } =
    usePost(addParticularEndPint, onSuccess);

  //Update Operation
  const particularUpdateEndpoint = API.UPDATE_VOUCHER_PARTICULAR;
  const { mutate: UpdateVoucherType, isLoading: updateParticularInProgress } =
    usePut(particularUpdateEndpoint, onSuccess);

  //Delete Operation
  const particularDeleteEndpoint = API.DEL_VOUCHER_PARTICULAR;
  const { mutate, isLoading: Loading } = useDelete(
    particularDeleteEndpoint,
    onSuccess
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
    let formData = { ...data, particularType: parseInt(data?.particularType) };
    if (isUpdating) {
      formData.id = parseInt(editableItem?.id);
      UpdateVoucherType(formData);
    } else {
      AddVoucherType(formData);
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

  const searchFields = [
    {
      label: 'Particular Type',
      name: 'particularType',
      type: 'dropdown',
      placeholder: 'Select An Option',
      dataLabel: 'name',
      dataValue: 'id',
      options: postingKeyCategoryTypes
    },
    {
      label: 'Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code'
    }
  ];

  const fields = [
    {
      label: 'Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Particular Type',
      name: 'particularType',
      type: 'searchableDropdown',
      options: postingKeyCategoryTypes,
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code'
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

  // Get particulars list
  const { data, isLoading, refetch } = useGET(
    API.VOUCHER_PARTICULAR_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={VOUCHER_PARTICULAR}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_PARTICULAR_LIST}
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
                    <h3>Add Voucher Particular</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {fields?.map((field, index) => (
                        <div className="form-group row" key={index}>
                          <div className="col-lg-12">
                            <CommonInputFields
                              control={control}
                              label={field?.label}
                              name={field?.name}
                              type={field?.type}
                              floatingLabel={true}
                              required={true}
                              placeholder={field?.placeholder}
                              errors={errors}
                              // onKeyPress={handleKeyPress}
                              {...(field?.type === 'searchableDropdown' && {
                                labelKey: field?.dataLabel,
                                valueKey: field?.dataValue,
                                options: field?.options,
                                // onChangeHandler: (data) => console.log(data),
                                isClearable: true
                              })}
                            />
                          </div>
                        </div>
                      ))}

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            addParticularInProgress ||
                            updateParticularInProgress ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            addParticularInProgress ||
                            updateParticularInProgress ||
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

const postingKeyCategoryTypes = [
  {
    name: 'Vendor',
    id: 1
  },
  {
    name: 'Customer',
    id: 2
  },
  {
    name: 'Bank',
    id: 3
  },
  {
    name: 'GL',
    id: 4
  }
];

export default VoucherParticulars;

