import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { MdDelete, MdModeEditOutline, MdClose } from 'react-icons/md';
import CommonModal from '../../components/common/CommonModal';
import Select from 'react-select';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { useNavigate } from 'react-router-dom';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useIsSearching from '../../hooks/useIsSearching';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePut from '../../hooks/use-put.hook';

import styles from '../chequeManagement/common.module.css';

const VoucherTypeParticularMap = () => {
  const {
    VOUCHER_TYPE_PARTICULAR,
    INTEGRATION_TITLE_TXT,
    VOUCHER_TYPE_PARTICULAR_LIST
  } = BREADCRUMB_TEXT.otaIntegration;

  const navigate = useNavigate();

  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const voucherTypeParticularUpdateSchema = yup
    .object({
      operationId: yup.string().trim().required('Select an operation'),
      voucherTypeId: yup.string().trim().required('Select a voucher type'),
      voucherParticularId: yup.string().trim().required('Select a particular'),
      transactionType: yup.string().trim().required('Select transaction type')
    })
    .required();

  const headings = [
    { label: 'Voucher Type', className: '', key: 'voucherType' },
    { label: 'Type Code', className: '', key: 'voucherTypeCode' },

    {
      label: 'Voucher Particular',
      className: '',
      key: 'voucherParticularName'
    },
    { label: 'Particular Code', className: '', key: 'voucherParticularCode' },
    { label: 'Transaction Type', className: '', key: 'transactionTypeName' },

    { label: 'Operation', className: '', key: 'operationName' },
    { label: 'Service Name', className: '', key: 'serviceName' }
    // {
    //   label: 'Supplier Wise Map',
    //   className: 'w-10 text-center',
    //   key: 'isSupplierWise',
    //   render: (value) => {
    //     if (value) {
    //       return '🟢 Yes';
    //     } else {
    //       return '🟤 No';
    //     }
    //   }
    // }
  ];

  const handleEdit = (data) => {
    setIsUpdating(true);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    navigate(`create`);
  };

  const modalClose = () => {
    setIsUpdating(false);
    setEditableItem({});
  };

  const {
    // register,
    handleSubmit,
    // reset,
    control,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(voucherTypeParticularUpdateSchema),
    values: {
      operationId: editableItem?.operationId,
      voucherTypeId: editableItem?.voucherTypeId,
      voucherParticularId: editableItem?.voucherParticularId,
      transactionType: editableItem?.transactionType
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Update Voucher Type
  const voucherTypeParticularUpdateEndpoint =
    API.UPDATE_VOUCHER_TYPE_PARTICULAR;
  const { mutate: UpdateVoucher, isLoading: updateInProgress } = usePut(
    voucherTypeParticularUpdateEndpoint,
    onSuccess
  );

  //Delete Voucher Type
  const voucherTypeParticularDeleteEndpoint = API.DEL_VOUCHER_TYPE_PARTICULAR;
  const { mutate } = useDelete(voucherTypeParticularDeleteEndpoint, onSuccess);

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
    }
    // else {
    //   AddVoucher(data);
    // }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('operationId', editableItem?.operationId);
      setValue('voucherTypeId', editableItem?.voucherTypeId);
      setValue('voucherParticularId', editableItem?.voucherParticularId);
      setValue('transactionType', editableItem?.transactionType);
    }
    // else {
    //   reset();
    // }
  };

  // Get operation dropdown list
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // Get voucher type dropdown list
  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}/?operationId=${watch('operationId') ?? ''}`
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // Get voucher particular dropdown list
  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  const TransactionTypeOption = [
    {
      name: 'Adjustment',
      id: 0
    },
    {
      name: 'Debit',
      id: 1
    },
    {
      name: 'Credit',
      id: 2
    }
  ];

  const searchFields = [
    {
      label: 'Operation Name',
      name: 'OperationId',
      type: 'dropdown',
      placeholder: 'Select Operation Name',
      dataLabel: 'name',
      dataValue: 'id',
      options: operationDropdownList?.data,
      isSearchable: true
    },
    {
      label: 'Voucher Type',
      name: 'VoucherTypeId',
      type: 'dropdown',
      options: VoucherTypeOptions,
      isSearchable: true,
      placeholder: 'Select Voucher Type',
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      label: 'Particular Name',
      name: 'VoucherParticularId',
      type: 'dropdown',
      options: ParticularTypeOptions,
      isSearchable: true,
      placeholder: 'Select Particular Name',
      dataLabel: 'name',
      dataValue: 'id'
    },
    // {
    //   label: 'Service',
    //   name: 'ServiceId',
    //   type: 'dropdown',
    //   placeholder: 'Select Particular Name',
    //   dataLabel: 'name',
    //   dataValue: 'id',
    //   options: ServiceCode
    // },
    {
      label: 'Is Debit',
      name: 'isDebit',
      type: 'dropdown',
      options: [
        {
          label: 'Yes',
          value: true
        },
        {
          label: 'No',
          value: false
        }
      ],
      placeholder: 'Select an option',
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Supplier Map',
      name: 'IsSupplierWise',
      type: 'dropdown',
      options: [
        {
          label: 'Yes',
          value: true
        },
        {
          label: 'No',
          value: false
        }
      ],
      placeholder: 'Select Supplier Map',
      dataLabel: 'label',
      dataValue: 'value'
    }
  ];

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all voucher type particular list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.VOUCHER_TYPE_PARTICULAR_LIST +
      `?ServiceId=1&ServiceId=2&ServiceId=3&ServiceId=4&ServiceId=5&ServiceId=6&ServiceId=7&ServiceId=8&ServiceId=9&PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
  );

  return (
    <>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={VOUCHER_TYPE_PARTICULAR}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_TYPE_PARTICULAR_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // handleExport={handleExport}
              // enableExport
              // excelIsLoading={excelLoading}
              refetch={refetch}
            />

            {/*...................... Filter Component  ......................*/}
            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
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
            </div>

            {isUpdating && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Update Mapping</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-operationId">
                          Select Operation
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name="operationId"
                            defaultValue={null}
                            render={({ field: { onChange, value, ref } }) => {
                              const selectedOption = OperationOptions?.find(
                                (e) => value === e?.id
                              );

                              return (
                                <Select
                                  inputRef={ref}
                                  inputId="val-operationId"
                                  options={OperationOptions}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  onChange={(e) => onChange(e.id)}
                                  value={selectedOption ?? null}
                                  classNamePrefix="select"
                                  placeholder="Select an operation"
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
                              {errors.operationId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-voucherTypeId">
                          Select Voucher Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name="voucherTypeId"
                            defaultValue={null}
                            render={({ field: { onChange, value, ref } }) => {
                              const selectedOpn = VoucherTypeOptions?.find(
                                (e) => value === e?.id
                              );

                              return (
                                <Select
                                  inputRef={ref}
                                  inputId="val-voucherTypeId"
                                  options={VoucherTypeOptions}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  onChange={(e) => onChange(e.id)}
                                  value={selectedOpn ?? null}
                                  classNamePrefix="select"
                                  placeholder="Select voucher type"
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
                              {errors.voucherTypeId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-voucherParticularId">
                          Select Particular
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name="voucherParticularId"
                            defaultValue={null}
                            render={({ field: { onChange, value, ref } }) => {
                              const selectedOpn = ParticularTypeOptions?.find(
                                (e) => value === e?.id
                              );

                              return (
                                <Select
                                  inputRef={ref}
                                  inputId="val-voucherParticularId"
                                  options={ParticularTypeOptions}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  onChange={(e) => onChange(e.id)}
                                  value={selectedOpn ?? null}
                                  classNamePrefix="select"
                                  placeholder="Select a particular"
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
                              {errors.voucherParticularId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-transactionType">
                          Select Transaction Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name="transactionType"
                            defaultValue={null}
                            render={({ field: { onChange, value, ref } }) => {
                              const selectedOpn = TransactionTypeOption?.find(
                                (e) => value === e?.id
                              );

                              return (
                                <Select
                                  inputRef={ref}
                                  inputId="val-transactionType"
                                  options={TransactionTypeOption}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  onChange={(e) => onChange(e.id)}
                                  value={selectedOpn ?? null}
                                  classNamePrefix="select"
                                  placeholder="Select transaction type"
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
                              {errors.transactionType?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={updateInProgress}>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={updateInProgress}>
                          Save
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </div>
              </CommonModal>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default VoucherTypeParticularMap;

