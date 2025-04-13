import React, { useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
// import Select from 'react-select';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

import { API } from '../../api/endpoints';
import CommonInputFields from '../../components/common/CommonInputFields';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { isEmptyObject } from '../../utils/commonFunc';
import { parseToIntOrNull } from '../../utils/other-text';
import { postingKeyTypes } from '../../utils/constants';
// import get from 'lodash/get';

const VoucherTypeParticularMapCreate = () => {
  const navigate = useNavigate();

  const { VOUCHER_TYPE_PARTICULAR, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const voucherTypeParticularItemSchema = yup
    .object()
    .shape({
      voucherParticularId: yup
        .string()
        .trim()
        .required('Select a voucher particular'),
      glIndicatorId: yup
        .string()
        .trim()
        .when('isSPGL', {
          is: true,
          then: (schema) => schema.required('Select a SPGL'),
          otherwise: (schema) => schema.notRequired()
        }),
      postingKeyId: yup.string().trim().required('Select a posting key'),
      isSPGL: yup.boolean().required(),
      isUsingDefault: yup.boolean().required(),
      isReceivedFromPayload: yup.boolean().required(),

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

      // defaultValue: yup
      //   .string()
      //   .trim()
      //   .when('isUsingDefault', {
      //     is: true,
      //     then: (schema) => schema.required('Select Default'),
      //     otherwise: (schema) => schema.notRequired()
      //   })
    })
    .test(
      'isReceivedFromPayload-or-isUsingDefault',
      'Either "Received From Payload" or "Using Default" must be selected',
      (values) => values.isReceivedFromPayload || values.isUsingDefault
    );

  const voucherTypeParticularSchema = yup
    .object({
      operationId: yup.string().trim().required('Select an operation'),
      voucherTypeId: yup.string().trim().required('Select a voucher type'),
      voucherParticularListDtos: yup
        .array()
        .of(voucherTypeParticularItemSchema)
        .required()
    })
    .required();

  // form hook
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    watch,
    formState: { errors, isDirty },
    clearErrors
  } = useForm({
    resolver: yupResolver(voucherTypeParticularSchema),
    defaultValues: {
      voucherTypeId: '',
      operationId: '',
      voucherParticularListDtos: [
        {
          voucherParticularId: '',
          glIndicatorId: '',
          postingKeyId: '',
          spglTypeId: '',
          isSPGL: false,
          spglOptions: [],
          particularOptions: [],
          defaultValueOptions: [],
          isReceivedFromPayload: false,
          isUsingDefault: false,
          defaultValue: ''
        }
      ]
    }
  });

  const handleNewRow = () => {
    append({
      voucherParticularId: '',
      glIndicatorId: '',
      postingKeyId: '',
      spglTypeId: '',
      isSPGL: false,
      spglOptions: [],
      particularOptions: [],
      defaultValueOptions: [],
      isReceivedFromPayload: false,
      isUsingDefault: false,
      defaultValue: ''
    });
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'voucherParticularListDtos'
  });

  // Get operation dropdown list //
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // Get voucher type dropdown list //
  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}?operationId=${watch('operationId')}`,
    null,
    !!watch('operationId')
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // Get posting keys dropdown list //
  const { data: postingKeyList } = useGET(API.POSTING_KEYS_DD);

  const fnClear = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
    navigate(-1);
  };

  // console.log(errors);
  const sanitizeFormData = (formData) => {
    return {
      voucherTypeId: parseToIntOrNull(formData.voucherTypeId),
      operationId: parseToIntOrNull(formData.operationId),
      voucherParticularListDtos: formData.voucherParticularListDtos.map(
        (item) => ({
          voucherParticularId: parseToIntOrNull(item.voucherParticularId),
          glIndicatorId: parseToIntOrNull(item.glIndicatorId),
          postingKeyId: parseToIntOrNull(item.postingKeyId),
          isReceivedFromPayload: item.isReceivedFromPayload,
          isUsingDefault: item.isUsingDefault,
          defaultValue: parseToIntOrNull(item.defaultValue)
        })
      )
    };
  };

  const onSubmit = (data) => {
    mutate(sanitizeFormData(data));
  };

  //Create Bank Branch
  const addEndPint = API.ADD_VOUCHER_TYPE_PARTICULAR;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

  const fieldsOutsideTable = [
    {
      label: 'Select Operation',
      name: 'operationId',
      options: OperationOptions
    },
    {
      label: 'Select Voucher Type',
      name: 'voucherTypeId',
      options: VoucherTypeOptions
    }
  ];

  const fieldsInsideTable = [
    {
      name: 'postingKeyId',
      options: postingKeyList?.data,
      type: 'searchableDropdown'
    },
    {
      name: 'voucherParticularId',
      type: 'searchableDropdown'
      // options: ParticularTypeOptions
    },
    {
      name: 'glIndicatorId',
      type: 'searchableDropdown'
      // options: SPGLoptions
    },
    {
      name: 'isReceivedFromPayload',
      type: 'checkbox'
    },
    {
      name: 'isUsingDefault',
      type: 'checkbox'
    },
    {
      name: 'defaultValue',
      type: 'searchableDropdown',
      options: []
    }
  ];

  const handleChange = async (data, field, index = null) => {
    // reset empty values //
    const fieldsToReset = {
      voucherTypeId: `voucherTypeId`,
      operationId: `operationId`,
      voucherParticularId: `voucherParticularListDtos[${index}].voucherParticularId`,
      glIndicatorId: `voucherParticularListDtos[${index}].glIndicatorId`,
      postingKeyId: `voucherParticularListDtos[${index}].postingKeyId`,
      spglTypeId: `voucherParticularListDtos[${index}].spglTypeId`,
      isSPGL: `voucherParticularListDtos[${index}].isSPGL`,
      spglOptions: `voucherParticularListDtos[${index}].spglOptions`,
      particularOptions: `voucherParticularListDtos[${index}].particularOptions`,
      defaultValueOptions: `voucherParticularListDtos[${index}].defaultValueOptions`,
      isReceivedFromPayload: `voucherParticularListDtos[${index}].isReceivedFromPayload`,
      isUsingDefault: `voucherParticularListDtos[${index}].isUsingDefault`,
      defaultValue: `voucherParticularListDtos[${index}].defaultValue`
    };

    if (isEmptyObject(data)) {
      const fieldName = fieldsToReset[field?.name];

      if (fieldName) {
        if (
          fieldName === 'postingKeyId' ||
          fieldName === 'isSPGL' ||
          fieldName === 'spglOptions' ||
          fieldName === 'particularOptions' ||
          fieldName === 'spglTypeId'
        ) {
          setValue('postingKeyId', '', { shouldDirty: true });
          setValue('isSPGL', false, { shouldDirty: true });
          setValue('spglTypeId', '', { shouldDirty: true });
          setValue('spglOptions', [], { shouldDirty: true });
          setValue('particularOptions', [], { shouldDirty: true });
          return;
        } else {
          setValue(fieldName, '', { shouldDirty: true });
          return;
        }
      }
    }
    // end | reset empty values //

    if (field?.name === 'operationId') {
      setValue(`voucherTypeId`, '', { shouldDirty: true });
    }

    if (field?.name === 'voucherParticularId') {
      setValue(`voucherParticularListDtos[${index}].glIndicatorId`, '', {
        shouldDirty: true
      });
      // setValue(`voucherParticularListDtos[${index}].postingKeyId`, '', {
      //   shouldDirty: true
      // });
    }

    if (field?.name === 'postingKeyId') {
      setValue(`voucherParticularListDtos[${index}].voucherParticularId`, '', {
        shouldDirty: true
      });

      setValue(`voucherParticularListDtos[${index}].glIndicatorId`, '', {
        shouldDirty: true
      });
      setValue(
        `voucherParticularListDtos[${index}].spglTypeId`,
        data?.type || '',
        { shouldDirty: true }
      );
      setValue(
        `voucherParticularListDtos[${index}].isSPGL`,
        data?.isSPGL ?? false,
        { shouldDirty: true }
      );

      setValue(`voucherParticularListDtos[${index}].defaultValue`, '', {
        shouldDirty: true
      });
      setValue(
        `voucherParticularListDtos[${index}].isReceivedFromPayload`,
        false,
        { shouldDirty: true }
      );
      setValue(`voucherParticularListDtos[${index}].isUsingDefault`, false, {
        shouldDirty: true
      });
      setValue(`voucherParticularListDtos[${index}].defaultValueOptions`, [], {
        shouldDirty: true
      });

      // ============== Particular Lists ==============
      const voucherParticularDropdownList = await accountingAxiosInstance.get(
        `${API.DROPDOWN_VOUCHER_PARTICULAR}?type=${data?.type}`
      );
      const particularList = voucherParticularDropdownList?.data ?? '';

      const particularOptions =
        particularList?.data?.map((item) => ({
          id: item.id,
          name: `${item.name} - (${item?.code})`
        })) ?? [];

      setValue(
        `voucherParticularListDtos[${index}].particularOptions`,
        particularOptions,
        {
          shouldDirty: true
        }
      );
      // ============== Particular Lists ==============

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

        setValue(
          `voucherParticularListDtos[${index}].spglOptions`,
          SPGLoptions || [],
          { shouldDirty: true }
        );
      } else {
        setValue(`voucherParticularListDtos[${index}].spglOptions`, [], {
          shouldDirty: true
        });
      }
    }
  };

  const [apiCache, setApiCache] = useState(new Map());

  const setDynamicAccountList = (respData, index, __TYPE) => {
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

    setValue(
      `voucherParticularListDtos[${index}].defaultValueOptions`,
      dynamicAccountList
    );
  };

  const handleCheckboxField = async (data, field, index = null) => {
    clearErrors(`voucherParticularListDtos[${index}]`);
    setValue(`voucherParticularListDtos[${index}].defaultValue`, null);

    if (field !== 'isUsingDefault' || !data) return;

    const selectedPostingKey = postingKeyList?.data?.find(
      (item) =>
        parseInt(item?.id) ===
        parseInt(getValues(`voucherParticularListDtos[${index}].postingKeyId`))
    );

    if (
      selectedPostingKey &&
      selectedPostingKey?.type !== postingKeyTypes?.GL
    ) {
      let reqURL = '';

      if (selectedPostingKey?.type === postingKeyTypes?.Bank) {
        reqURL = `${API.DROPDOWN_ACCOUNT}`;
      }
      if (selectedPostingKey?.type === postingKeyTypes?.Gateway) {
        reqURL = `${API.GATEWAY_DD}`;
      }
      if (selectedPostingKey?.type === postingKeyTypes?.Vendor) {
        reqURL = `${API.SUPPLIER_INDICATOR_LIST}?isSpgl=${selectedPostingKey?.isSPGL}&type=${selectedPostingKey?.type}`;
      }
      if (selectedPostingKey?.type === postingKeyTypes?.Customer) {
        reqURL = `${API.CUSTOMER_INDICATOR_LIST}?isSpgl=${selectedPostingKey?.isSPGL}&type=${selectedPostingKey?.type}`;
      }

      if (apiCache.has(reqURL)) {
        const cachedData = apiCache.get(reqURL);
        setDynamicAccountList(cachedData, index, selectedPostingKey?.type);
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

        setDynamicAccountList(respData, index, selectedPostingKey?.type);
      } catch (error) {
        console.error('Error from API:', error);
        throw new Error('Error from API');
      }
    }
  };

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={VOUCHER_TYPE_PARTICULAR}
        isBack
        subMenus={['Create']}
      />

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            <>
              <div className="row p-2">
                {fieldsOutsideTable.map((field, index) => (
                  <div className="col-6" key={index}>
                    <CommonInputFields
                      name={field?.name}
                      label={field?.label}
                      options={field?.options}
                      onChangeHandler={(data) => handleChange(data, field)}
                      errors={errors}
                      control={control}
                      type={'searchableDropdown'}
                      labelKey={'name'}
                      valueKey={'id'}
                      floatingLabel={true}
                      required={true}
                      isClearable={true}
                      optionMaxWidth={'400px'}
                    />
                  </div>
                ))}
              </div>

              <div className="row ps-2 pe-2 mt-3">
                <Table
                  responsive
                  className="primary-table-bordered table-bordered">
                  <thead className="thead-primary">
                    <tr className="bg-primary">
                      <th className="text-wrap">SL</th>
                      <th className="text-wrap">Posting Key</th>
                      <th className="text-wrap">Particular</th>
                      <th className="text-wrap">SPGL</th>
                      <th className="text-wrap">From Payload</th>
                      <th className="text-wrap">Is Default</th>
                      <th className="text-wrap">Default Value</th>
                      <th
                        className="text-wrap text-center"
                        style={{ width: '40px' }}>
                        Remove
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((item, index) => (
                      <React.Fragment key={item.id}>
                        <tr>
                          {/* ----------------- SL ----------------- */}
                          <td>{index + 1}</td>

                          {/* ----------------- Particular / Posting Key / SPGL ----------------- */}
                          {fieldsInsideTable.map((field, locIndex) => (
                            <td key={locIndex}>
                              <CommonInputFields
                                name={`voucherParticularListDtos[${index}].${field?.name}`}
                                nestedData
                                errors={errors}
                                control={control}
                                type={field?.type}
                                noBottomMargin
                                {...(field?.type === 'searchableDropdown'
                                  ? {
                                      options:
                                        field?.name === 'glIndicatorId'
                                          ? watch(
                                              `voucherParticularListDtos[${index}].spglOptions`
                                            )
                                          : field?.name ===
                                              'voucherParticularId'
                                            ? watch(
                                                `voucherParticularListDtos[${index}].particularOptions`
                                              )
                                            : field?.name === 'defaultValue'
                                              ? watch(
                                                  `voucherParticularListDtos[${index}].defaultValueOptions`
                                                )
                                              : field?.options,
                                      onChangeHandler: (data) =>
                                        handleChange(data, field, index),
                                      labelKey: 'name',
                                      valueKey: 'id',
                                      isClearable: true,
                                      optionMaxWidth: '400px',
                                      ...(field?.name === 'glIndicatorId'
                                        ? {
                                            readOnly: !watch(
                                              `voucherParticularListDtos[${index}].isSPGL`
                                            )
                                          }
                                        : {}),
                                      ...(field?.name === 'defaultValue'
                                        ? {
                                            readOnly:
                                              !watch(
                                                `voucherParticularListDtos[${index}].isUsingDefault`
                                              ) ||
                                              watch(
                                                `voucherParticularListDtos[${index}].spglTypeId`
                                              ) === 4
                                          }
                                        : {})
                                    }
                                  : {
                                      disabled: !watch(
                                        `voucherParticularListDtos[${index}].postingKeyId`
                                      ),
                                      onChange: (fieldValue) =>
                                        handleCheckboxField(
                                          fieldValue,
                                          field?.name,
                                          index
                                        ),
                                      text:
                                        field?.name === 'isUsingDefault'
                                          ? watch(
                                              `voucherParticularListDtos[${index}].isUsingDefault`
                                            )
                                            ? 'Yes'
                                            : 'No'
                                          : watch(
                                                `voucherParticularListDtos[${index}].isReceivedFromPayload`
                                              )
                                            ? 'Yes'
                                            : 'No'
                                    })}
                              />
                            </td>
                          ))}

                          {/* ----------------- Remove Button ----------------- */}
                          <td className="d-flex justify-content-center">
                            <Button
                              onClick={() => remove(index)}
                              style={{
                                justifyContent: 'center',
                                alignItems: 'center',
                                display: 'flex'
                              }}
                              variant="none"
                              disabled={fields.length < 2}>
                              <MdRemoveCircle
                                style={{
                                  fontSize: '30px',
                                  color: fields.length < 2 ? 'gray' : 'red'
                                }}
                              />
                            </Button>
                          </td>
                        </tr>

                        {/* -------- Error Row (only appears if there is an error for this row) -------- */}
                        {errors?.voucherParticularListDtos?.[index]?.root && (
                          <tr>
                            <td colSpan={8}>
                              <p className="text-danger m-0 ps-2">
                                {
                                  errors.voucherParticularListDtos[index].root
                                    .message
                                }
                              </p>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </Table>

                {/* ----------------- Add Button ----------------- */}
                <div className="row mt-2">
                  {/* {errors.voucherParticularListDtos?.map(
                    (error, index) =>
                      error?.root && (
                        <p key={index} className="text-danger m-0">
                          Error in row {index + 1}: {error.root.message}
                        </p>
                      )
                  )} */}
                  <div className="d-flex justify-content-end">
                    <Button
                      type="button"
                      style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                        display: 'flex',
                        border: '1px solid green'
                      }}
                      variant="none"
                      onClick={handleNewRow}>
                      <MdAddCircle
                        style={{
                          width: '30px',
                          height: '30px',
                          color: 'green'
                        }}
                      />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <button
                    type="reset"
                    className="btn btn-danger"
                    onClick={fnClear}
                    disabled={isLoading || !isDirty}>
                    Reset
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading || !isDirty}>
                    Save
                  </button>
                </div>
              </div>
            </>
          </form>
        </div>
      </div>
    </>
  );
};

export default VoucherTypeParticularMapCreate;

