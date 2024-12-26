import React from 'react';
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
// import get from 'lodash/get';

const VoucherTypeParticularMapCreate = () => {
  const navigate = useNavigate();
  // const [currentIndex, setCurrentIndex] = useState(null);

  const { VOUCHER_TYPE_PARTICULAR, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const voucherTypeParticularItemSchema = yup.object().shape({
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
    isSPGL: yup.boolean().required()
  });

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
    formState: { errors, isDirty }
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
          spglOptions: []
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
      spglOptions: []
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

  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  const fnClear = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
    navigate(-1);
  };

  const parseToIntOrNull = (value) => {
    return value && !isNaN(parseInt(value)) ? parseInt(value, 10) : null;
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
          postingKeyId: parseToIntOrNull(item.postingKeyId)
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
      name: 'voucherParticularId',
      options: ParticularTypeOptions
    },
    {
      name: 'postingKeyId',
      options: postingKeyList?.data
    },
    {
      name: 'glIndicatorId'
      // options: SPGLoptions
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
      spglOptions: `voucherParticularListDtos[${index}].spglOptions`
    };

    if (isEmptyObject(data)) {
      const fieldName = fieldsToReset[field?.name];

      if (fieldName) {
        if (
          fieldName === 'postingKeyId' ||
          fieldName === 'isSPGL' ||
          fieldName === 'spglOptions' ||
          fieldName === 'spglTypeId'
        ) {
          setValue('postingKeyId', '', { shouldDirty: true });
          setValue('isSPGL', false, { shouldDirty: true });
          setValue('spglTypeId', '', { shouldDirty: true });
          setValue('spglOptions', [], { shouldDirty: true });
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
      setValue(`voucherParticularListDtos[${index}].postingKeyId`, '', {
        shouldDirty: true
      });
    }

    if (field?.name === 'postingKeyId') {
      setValue(`voucherParticularListDtos[${index}].glIndicatorId`, '', { shouldDirty: true });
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
        // console.log(SPGLoptions);
      } else {
        setValue(`voucherParticularListDtos[${index}].spglOptions`, [], {
          shouldDirty: true
        });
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

              <div className="row ps-4 mt-3">
                <Table
                  responsive
                  className="primary-table-bordered table-bordered row">
                  <thead className="thead-primary">
                    <tr className="row bg-primary">
                      <th className="col-md-1">SL</th>
                      <th className="col-md-3">Particular </th>
                      <th className="col-md-3">Posting Key</th>
                      <th className="col-md-3">SPGL</th>
                      <th className="col-md-2"></th>
                    </tr>
                  </thead>
                </Table>

                {/* <div className="row"> */}
                {fields.map((item, index) => {
                  return (
                    <div key={item.id} className="row mt-2">
                      {/* ----------------- SL ----------------- */}
                      <div className="col-md-1">{index + 1}</div>

                      {/* ----------------- Particular / Posting Key / SPGL ----------------- */}
                      {fieldsInsideTable.map((field, locIndex) => (
                        <div className="col-md-3" key={locIndex}>
                          <CommonInputFields
                            // name={field?.name}
                            name={`voucherParticularListDtos[${index}].${field?.name}`}
                            options={
                              field?.name === 'glIndicatorId'
                                ? watch(
                                    `voucherParticularListDtos[${index}].spglOptions`
                                  )
                                : field?.options
                            }
                            onChangeHandler={(data) =>
                              handleChange(data, field, index)
                            }
                            nestedData
                            errors={errors}
                            control={control}
                            type={'searchableDropdown'}
                            labelKey={'name'}
                            valueKey={'id'}
                            // floatingLabel={true}
                            // required={true}
                            isClearable={true}
                            optionMaxWidth={'400px'}
                            {...(field?.name === 'glIndicatorId' && {
                              readOnly: !watch(
                                `voucherParticularListDtos[${index}].isSPGL`
                              )
                            })}
                          />
                        </div>
                      ))}

                      <div className="col-md-2">
                        <div
                        // className={`${styles.removeBtnPositionStyle} position-absolute`}
                        >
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
                        </div>
                      </div>
                    </div>
                  );
                })}
                {/* </div> */}

                <div className="row mt-2">
                  {/* <div > */}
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
                  {/* </div> */}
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
