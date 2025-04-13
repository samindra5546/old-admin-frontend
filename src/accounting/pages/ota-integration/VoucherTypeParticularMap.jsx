import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonInputFields from '../../components/common/CommonInputFields';
import useAccessPermission from '../../hooks/useAccessPermission';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { isEmptyObject } from '../../utils/commonFunc';
import { parseToIntOrNull } from '../../utils/other-text';
import styles from '../chequeManagement/common.module.css';
import { postingKeyTypes } from '../../utils/constants';

const VoucherTypeParticularMap = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const {
    VOUCHER_TYPE_PARTICULAR,
    INTEGRATION_TITLE_TXT,
    VOUCHER_TYPE_PARTICULAR_LIST
  } = BREADCRUMB_TEXT.otaIntegration;

  const navigate = useNavigate();

  const [postingTypeId, setPostingTypeId] = useState(null);
  const [editableItem, setEditableItem] = useState({});
  const [dependentOperationKeyId, setDependentOperationKeyId] = useState();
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
      postingKeyId: yup.string().trim().required('Select a posting key'),
      isSPGL: yup.boolean().required(),

      glIndicatorId: yup
        .string()
        .trim()
        .when('isSPGL', {
          is: true,
          then: (schema) => schema.required('Select a SPGL'),
          otherwise: (schema) => schema.notRequired()
        }),

      defaultValue: yup
        .string()
        .trim()
        .when(
          ['isUsingDefault', 'spglTypeId'],
          ([isUsingDefault, spglTypeId], schema) => {
            if (spglTypeId === 4) {
              return schema.notRequired();
            }
            return isUsingDefault
              ? schema.required('Select Default')
              : schema.notRequired();
          }
        )
      // transactionType: yup.string().trim().required('Select Document Type')
    })
    .test(
      'at-least-one-toggle-true',
      'Either "Received From Payload" or "Using Default" must be selected',
      function (value) {
        if (!value) return false;
        const { isReceivedFromPayload, isUsingDefault } = value;
        return isReceivedFromPayload || isUsingDefault;
      }
    )
    .required();

  const headings = [
    { label: 'Service Name', className: '', key: 'serviceName' },
    { label: 'Operation', className: '', key: 'operationName' },
    { label: 'Type Code', className: '', key: 'voucherTypeCode' },
    { label: 'Voucher Type', className: '', key: 'voucherType' },
    { label: 'Particular Code', className: '', key: 'voucherParticularCode' },
    {
      label: 'Voucher Particular',
      className: '',
      key: 'voucherParticularName'
    },
    { label: 'Posting Key', className: '', key: 'postingKeyName' },
    {
      label: 'SPGL',
      className: '',
      key: 'glIndicatorName',
      render: (value, item) => {
        return value ? `${value} (${item?.indicator})` : '';
      }
    },
    {
      label: 'From Payload',
      className: '',
      key: 'isReceivedFromPayload',
      render: (value) => {
        if (value) {
          return '🟢 Yes';
        } else {
          return '🟤 No';
        }
      }
    },
    {
      label: 'Is Default',
      className: '',
      key: 'isUsingDefault',
      render: (value) => {
        if (value) {
          return '🟢 Yes';
        } else {
          return '🟤 No';
        }
      }
    },
    { label: 'Default Value', className: '', key: 'defaultAccount' } //
  ];

  const handleEdit = (data) => {
    setIsUpdating(true);
    setEditableItem(data);
    setPostingTypeId(data?.postingKeyType);
    handleCheckBoxChange(
      data?.isUsingDefault,
      true,
      data?.postingKeyType,
      data?.isSPGL
    );
  };

  const handleAddBtn = () => {
    navigate(`create`);
  };

  const modalClose = () => {
    setIsUpdating(false);
    setEditableItem({});
    setPostingTypeId(null);
    clearMap();
  };

  const initialValues = {
    operationId: '',
    voucherTypeId: '',
    voucherParticularId: '',
    postingKeyId: '',
    glIndicatorId: '',
    isSPGL: false,
    spglTypeId: '',
    isReceivedFromPayload: false,
    isUsingDefault: false,
    defaultValue: ''
  };

  const {
    // register,
    handleSubmit,
    reset,
    control,
    setValue,
    getValues,
    watch,
    formState: { errors, isDirty },
    clearErrors
  } = useForm({
    resolver: yupResolver(voucherTypeParticularUpdateSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          operationId: editableItem?.operationId,
          voucherTypeId: editableItem?.voucherTypeId,
          voucherParticularId: editableItem?.voucherParticularId,
          postingKeyId: editableItem?.postingKeyId,
          isSPGL: editableItem?.isSPGL,
          spglTypeId: editableItem?.postingKeyType,
          glIndicatorId: editableItem?.glIndicatorId,
          isReceivedFromPayload: editableItem?.isReceivedFromPayload,
          isUsingDefault: editableItem?.isUsingDefault,
          defaultValue: editableItem?.defaultValue
          // transactionType: editableItem?.transactionType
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
    const formData = {
      voucherTypeId: parseToIntOrNull(data.voucherTypeId),
      voucherParticularId: parseToIntOrNull(data.voucherParticularId),
      postingKeyId: parseToIntOrNull(data.postingKeyId),
      operationId: parseToIntOrNull(data.operationId),
      glIndicatorId: parseToIntOrNull(data.glIndicatorId),
      isReceivedFromPayload: data.isReceivedFromPayload,
      isUsingDefault: data.isUsingDefault,
      defaultValue: parseToIntOrNull(data.defaultValue)
    };

    if (isUpdating) {
      formData.id = editableItem?.id;
      UpdateVoucher(formData);
      // console.log(formData);
    }

    // else {
    //   AddVoucher(data);
    // }
  };

  // clear form data
  const fnClear = () => reset();

  //-------------- Get operation dropdown list --------------
  const { data: operationDropdownList } = useGET(
    API.DROPDOWN_OPERATION,
    null,
    !!Object.keys(editableItem)?.length > 0 || searchLayout
  );
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  //-------------- Get voucher type dropdown list --------------
  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}?operationId=${watch('operationId') || dependentOperationKeyId}`,
    null,
    !!watch('operationId') || !!dependentOperationKeyId
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  //-------------- Get voucher particular dropdown list --------------
  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR,
    null,
    !!Object.keys(editableItem)?.length > 0 || searchLayout
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  //-------------- Get SPGL dropdown list --------------
  const { data: spglDropdownList } = useGET(
    `${API.SP_CODE_DD}?spglTypeId=${parseInt(postingTypeId)}`,
    null,
    !!postingTypeId
  );
  const spglOptions =
    spglDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `(${item?.indicator}) - ${item.name}`
    })) ?? [];

  //-------------- Get posting key dropdown list --------------
  const { data: postingKeyList } = useGET(API.POSTING_KEYS_DD);

  const searchFields = [
    {
      label: 'Operation Name',
      name: 'OperationId',
      options: operationDropdownList?.data,
      isSearchable: true,
      optionMaxWidth: '400px',
      placeholder: 'Select Operation Name',
      dataLabel: 'name',
      dataValue: 'id',
      isClearable: true
    },
    {
      label: 'Voucher Type',
      name: 'VoucherTypeId',
      options: VoucherTypeOptions,
      isSearchable: true,
      optionMaxWidth: '400px',
      placeholder: 'Select Voucher Type',
      dataLabel: 'name',
      dataValue: 'id',
      isClearable: true
    },
    {
      label: 'Particular Name',
      name: 'VoucherParticularId',
      options: ParticularTypeOptions,
      isSearchable: true,
      optionMaxWidth: '400px',
      placeholder: 'Select Particular Name',
      dataLabel: 'name',
      dataValue: 'id',
      isClearable: true
    },
    {
      label: 'Posting Key',
      name: 'PostingKeyId',
      options: postingKeyList?.data,
      isSearchable: true,
      optionMaxWidth: '400px',
      placeholder: 'Select Posting Key',
      dataLabel: 'name',
      dataValue: 'id',
      isClearable: true
    }
    // {
    //   label: 'Service',
    //   name: 'ServiceId',
    //   type: 'dropdown',
    //   placeholder: 'Select Particular Name',
    //   dataLabel: 'name',
    //   dataValue: 'id',
    //   options: ServiceCode
    // },
    // {
    //   label: 'Is Debit',
    //   name: 'isDebit',
    //   type: 'dropdown',
    //   options: [
    //     {
    //       label: 'Yes',
    //       value: true
    //     },
    //     {
    //       label: 'No',
    //       value: false
    //     }
    //   ],
    //   placeholder: 'Select an option',
    //   dataLabel: 'label',
    //   dataValue: 'value'
    // },
    // {
    //   label: 'Supplier Map',
    //   name: 'IsSupplierWise',
    //   type: 'dropdown',
    //   options: [
    //     {
    //       label: 'Yes',
    //       value: true
    //     },
    //     {
    //       label: 'No',
    //       value: false
    //     }
    //   ],
    //   placeholder: 'Select Supplier Map',
    //   dataLabel: 'label',
    //   dataValue: 'value'
    // }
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

  // Get all voucher type particular list
  const { data, isLoading, refetch } = useGET(
    API.VOUCHER_TYPE_PARTICULAR_LIST +
      `?ServiceId=1&ServiceId=2&ServiceId=3&ServiceId=4&ServiceId=5&ServiceId=6&ServiceId=7&ServiceId=8&ServiceId=9&PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const fields = [
    // `voucherParticularListDtos[${index}].voucherParticularId`
    {
      label: 'Operation',
      name: 'operationId',
      type: 'searchableDropdown',
      options: OperationOptions
    },
    {
      label: 'Voucher Type',
      name: 'voucherTypeId',
      type: 'searchableDropdown',
      options: VoucherTypeOptions
    },
    {
      label: 'Posting Key',
      name: 'postingKeyId',
      type: 'searchableDropdown',
      options: postingKeyList?.data
    },
    {
      label: 'Voucher Particular',
      name: 'voucherParticularId',
      type: 'searchableDropdown',
      options: ParticularTypeOptions
    },
    {
      label: 'SPGL',
      name: 'glIndicatorId',
      type: 'searchableDropdown',
      options: spglOptions
    },
    {
      label: 'From Payload',
      name: 'isReceivedFromPayload',
      type: 'checkbox'
    },
    {
      label: 'Using Default',
      name: 'isUsingDefault',
      type: 'checkbox'
    },
    {
      label: 'Default Value',
      name: 'defaultValue',
      type: 'searchableDropdown',
      options: []
    }
  ];

  const handleChange = async (data, field) => {
    if (field?.name === 'operationId') {
      setValue(`voucherTypeId`, '', { shouldDirty: true });
    }

    // if (field?.name === 'voucherParticularId') {
    //   setValue(`glIndicatorId`, '', { shouldDirty: true });
    //   setValue(`postingKeyId`, '', { shouldDirty: true });
    // }

    if (field?.name === 'postingKeyId') {
      setPostingTypeId(null);

      setValue(`voucherParticularId`, '', { shouldDirty: true });
      setValue(`glIndicatorId`, '', { shouldDirty: true });
      setValue(`spglTypeId`, data?.type, { shouldDirty: true });
      setValue(`isSPGL`, data?.isSPGL, { shouldDirty: true });

      setValue(`isReceivedFromPayload`, false, { shouldDirty: true });
      setValue(`isUsingDefault`, false, { shouldDirty: true });
      setValue(`defaultValue`, '', { shouldDirty: true });

      if (data?.isSPGL) {
        const spglDropdownResp = await accountingAxiosInstance.get(
          `${API.SP_CODE_DD}?spglTypeId=${data?.type}`
        );
        const SPGLlist = spglDropdownResp?.data ?? '';

        const SPGLoptions =
          SPGLlist?.data?.map((item) => ({
            id: item.id,
            name: `${item.indicator} - (${item?.name})`
          })) ?? [];

        setValue(`spglOptions`, SPGLoptions, { shouldDirty: true });
      } else {
        setValue(`spglOptions`, [], { shouldDirty: true });
      }
    }
  };

  const [apiCache, setApiCache] = useState(new Map());

  const clearMap = () => {
    setApiCache(new Map());
  };

  const setDynamicAccountList = (respData, __TYPE) => {
    const dynamicAccountList =
      respData?.length > 0
        ? respData.map((item) => {
            if (__TYPE === postingKeyTypes?.Vendor) {
              return {
                code: `${item?.supplierNumber} ${item?.supplierName}`,
                name: `${item?.supplierName}`,
                id: item?.id,
                indicatorDropdown: item?.indicatorDropdown,
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyTypes?.Customer) {
              return {
                code: `${item?.customerNumber} ${item?.customerName}`,
                name: `${item?.customerName}`,
                id: item?.id,
                indicatorDropdown: item?.indicatorDropdown,
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyTypes?.Bank) {
              return {
                code: `${item?.code} ${item?.name}`,
                name: `${item?.name}`,
                id: item?.id,
                indicatorDropdown: [],
                type: __TYPE
              };
            }

            if (__TYPE === postingKeyTypes?.Gateway) {
              return {
                code: `${item?.code} ${item?.name}`,
                name: `${item?.name}`,
                id: item?.id,
                indicatorDropdown: [],
                type: __TYPE
              };
            }
          })
        : [];

    setValue(`defaultValueOptions`, dynamicAccountList);
  };

  const handleCheckBoxChange = async (
    data,
    isInitialLoad = false,
    type = '',
    isSPGL = false
  ) => {
    if (!data) {
      setValue(`defaultValue`, '', { shouldDirty: true });
      return;
    }

    let selectedPostingKeyType = '';
    let selectedPostingKeyIsSPGL = '';

    if (isInitialLoad) {
      selectedPostingKeyType = type;
      selectedPostingKeyIsSPGL = isSPGL;
    } else {
      selectedPostingKeyType = getValues('spglTypeId');
      selectedPostingKeyIsSPGL = getValues('isSPGL');
    }

    if (selectedPostingKeyType !== postingKeyTypes?.GL) {
      let reqURL = '';

      if (selectedPostingKeyType === postingKeyTypes?.Bank) {
        reqURL = `${API.DROPDOWN_ACCOUNT}`;
      }
      if (selectedPostingKeyType === postingKeyTypes?.Gateway) {
        reqURL = `${API.GATEWAY_DD}`;
      }
      if (selectedPostingKeyType === postingKeyTypes?.Vendor) {
        reqURL = `${API.SUPPLIER_INDICATOR_LIST}?isSpgl=${selectedPostingKeyIsSPGL}&type=${selectedPostingKeyType}`;
      }
      if (selectedPostingKeyType === postingKeyTypes?.Customer) {
        reqURL = `${API.CUSTOMER_INDICATOR_LIST}?isSpgl=${selectedPostingKeyIsSPGL}&type=${selectedPostingKeyType}`;
      }

      if (apiCache.has(reqURL)) {
        const cachedData = apiCache.get(reqURL);
        setDynamicAccountList(cachedData, selectedPostingKeyType);
        return;
      }

      try {
        const response = await accountingAxiosInstance.get(reqURL);
        const respData = response?.data?.data || [];

        setApiCache((prevCache) => {
          const newCache = new Map(prevCache);
          newCache.set(reqURL, respData);
          return newCache;
        });
        setDynamicAccountList(respData, selectedPostingKeyType);
      } catch (error) {
        // console.error('Error from API:', error);
        throw new Error('Error from API');
      }
    }
  };

  const handleFormReset = () => {
    const preservedDefaultValueOptions = watch('defaultValueOptions');
    const preservedSpglOptions = watch('spglOptions');

    reset({
      ...{
        operationId: editableItem?.operationId,
        voucherTypeId: editableItem?.voucherTypeId,
        voucherParticularId: editableItem?.voucherParticularId,
        postingKeyId: editableItem?.postingKeyId,
        isSPGL: editableItem?.isSPGL,
        spglTypeId: editableItem?.postingKeyType,
        glIndicatorId: editableItem?.glIndicatorId,
        isReceivedFromPayload: editableItem?.isReceivedFromPayload,
        isUsingDefault: editableItem?.isUsingDefault,
        defaultValue: editableItem?.defaultValue
        // transactionType: editableItem?.transactionType
      },
      defaultValueOptions: preservedDefaultValueOptions,
      spglOptions: preservedSpglOptions
    });
  };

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
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
                handleSelectedData={(info, dt) => {
                  if (info === 'OperationId') {
                    setDependentOperationKeyId(dt?.id);
                  }
                }}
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

            {isUpdating && hasUpdatePermission && (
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
                      {fields.map((field, locIndex) => (
                        <div key={locIndex}>
                          <CommonInputFields
                            label={field?.label}
                            name={field?.name}
                            errors={errors}
                            control={control}
                            type={field?.type}
                            floatingLabel={true}
                            required={true}
                            {...(field?.type === 'checkbox' && {
                              required: false
                            })}
                            {...(field?.name === 'isUsingDefault' && {
                              text: watch('isUsingDefault') ? 'Yes' : 'No',
                              floatingLabel: false,
                              onChange: handleCheckBoxChange
                            })}
                            {...(field?.name === 'isReceivedFromPayload' && {
                              text: watch('isReceivedFromPayload')
                                ? 'Yes'
                                : 'No',
                              floatingLabel: false
                            })}
                            {...(field?.type === 'searchableDropdown' && {
                              options:
                                field?.name === 'glIndicatorId' &&
                                !postingTypeId
                                  ? watch(`spglOptions`)
                                  : field?.name === 'defaultValue'
                                    ? watch(`defaultValueOptions`)
                                    : field?.options,
                              onChangeHandler: (data) =>
                                handleChange(data, field),
                              // labelKey: 'name',
                              // valueKey: 'id',
                              isClearable: true,
                              optionMaxWidth: '400px'
                            })}
                            {...(field?.name === 'glIndicatorId' && {
                              readOnly: !watch(`isSPGL`),
                              required: watch('isSPGL')
                            })}
                            {...(field?.name === 'defaultValue' && {
                              required:
                                watch('isUsingDefault') &&
                                watch(`spglTypeId`) !== postingKeyTypes?.GL,
                              readOnly:
                                !watch(`isUsingDefault`) ||
                                watch(`spglTypeId`) === postingKeyTypes?.GL
                            })}
                          />
                        </div>
                      ))}

                      {/* <div className="form-group mb-2 row">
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
                      </div> */}

                      {/* <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-transactionType">
                          Select Document Type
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
                                  placeholder="Select Document Type"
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
                      </div> */}

                      {errors['']?.message && (
                        <p className="text-danger m-0 ps-2">
                          {errors['']?.message}
                        </p>
                      )}

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={handleFormReset}
                          disabled={updateInProgress || !isDirty}>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={updateInProgress || !isDirty}>
                          Save
                        </button>
                      </div>
                    </>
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

