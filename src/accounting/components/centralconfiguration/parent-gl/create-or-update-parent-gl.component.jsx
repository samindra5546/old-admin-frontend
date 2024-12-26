//hook
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';

//schema
import {
  ParentGlValidationSchemaAdd,
  ParentGlValidationSchemaEdit
} from '../validation/parent-gl-validation-schema';

//components
import { Button, Col, Form, InputGroup, Row } from 'react-bootstrap';
import CommonInputFields, {
  CustomFieldLayout
} from '../../common/CommonInputFields';

// APIs
import { API } from '../../../api/endpoints';

//notification toast
// import { format } from 'date-fns';
import { BiSearch } from 'react-icons/bi';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { allowOnlyIntegerNumber } from '../../../utils/commonFunc';
import { FORM_TEXTS } from '../../../utils/formText';
import SearchModal from '../../common/SearchModal';

const CreateOrUpdateParentGL = ({ closebtn, editItem, refetch, setEditFn }) => {
  const [showModal, setShowModal] = useState(false);

  // All Function
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
    setError
  } = useForm({
    resolver: yupResolver(
      editItem ? ParentGlValidationSchemaEdit : ParentGlValidationSchemaAdd
    ),
    defaultValues: {
      accParent: '',
      accParentName: '',
      accParentId: '',
      accountNo: '',
      accName: '',
      accTypeId: '',
      accTypeName: '',
      accLevel: '',
      currencyCode: '',
      accStatus: true,
      currencyInformationId: ''
    },
    values: editItem || null
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    reset({ accParent: '', accountNo: '' });
    refetch();
    closebtn();
  };

  // add parent gl
  const { mutate, isLoading } = usePost(API.AddChartOfParentAccount, onSuccess);

  // update parent gl
  //update weekend
  const updateParentGlEndPoint = API.UpdateChartOfParentAccount;

  const { mutate: parentGlUpdatedData, isLoading: isloadingUpdate } = usePut(
    updateParentGlEndPoint,
    onSuccess
  );

  const _handleSubmit = (data) => {
    editItem?.id
      ? parentGlUpdatedData(data)
      : mutate({
          ...data,
          accountNo: data?.accParent?.split('')[0] + data?.accountNo
        });
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  // set values for common input fields
  function setCommonInputFieldValues(obj) {
    setValue('accParent', obj?.accountNo, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    setValue('accParentId', obj?.id, { shouldDirty: true });
    setValue('accLevel', obj?.accLevel ? parseInt(obj?.accLevel) + 1 : 1, {
      shouldDirty: true
    });
  }

  // autocomplete value from select
  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });
  };

  const getSelectedValueParentGlName = (obj) => {
    if (!obj) return;

    setCommonInputFieldValues(obj);
    setValue('accTypeId', obj?.accTypeId, { shouldDirty: true });
    setValue('accTypeName', obj?.accTypeName, { shouldDirty: true });
    setValue('currencyCode', obj?.currencyCode, { shouldDirty: true });
    setValue('currencyInformationId', obj?.currencyInformationId, {
      shouldDirty: true
    });
  };

  // autocomplete value from modal-search
  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;

    setEditFn(null);

    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });

    setCommonInputFieldValues(obj);
    setValue('accName', '', { shouldDirty: true });
    setValue('accountNo', '', { shouldDirty: true });
  };

  // form clear action
  const fnClear = () => {
    if (editItem?.id) {
      setValue('accountNo', editItem?.accountNo, { shouldDirty: true });
      setValue('accLevel', editItem?.accLevel, { shouldDirty: true });
      setValue('accName', editItem?.accName, { shouldDirty: true });
      setValue('accParent', editItem?.accParent, { shouldDirty: true });
      setValue('accParentId', editItem?.accParentId, { shouldDirty: true });
      setValue('accParentName', editItem?.accParentName, { shouldDirty: true });
      setValue('accTypeId', editItem?.accTypeId, { shouldDirty: true });
      setValue('accTypeName', editItem?.accTypeName, { shouldDirty: true });
      setValue('currencyCode', editItem?.currencyCode, { shouldDirty: true });
      setValue('accStatus', editItem?.accStatus, { shouldDirty: true });
    } else {
      reset();
    }
  };

  // form-text
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  // side-effects
  useEffect(() => {
    editItem?.id && setError('accountNo', null);
  }, [editItem?.id]);

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.map((field) =>
              field?.name === 'accountNo' && !editItem ? (
                <Col xs={12} sm={6} key={field?.name}>
                  <CustomFieldLayout
                    label={field?.label}
                    errors={errors}
                    type={field?.type}
                    name={field?.name}
                    required={field?.required}>
                    <Controller
                      name={field?.name}
                      control={control}
                      render={({ field: { value, onChange, ...rest } }) => (
                        <InputGroup className="mb-3">
                          <InputGroup.Text>
                            {watch('accParent')?.split('')[0]}
                          </InputGroup.Text>
                          <Form.Control
                            value={value}
                            onKeyPress={allowOnlyIntegerNumber}
                            onChange={(e) => {
                              if (e.target.value.length > 4) {
                                e.preventDefault();
                                return;
                              }
                              onChange(e);
                              control.setError(field?.name, null);
                            }}
                          />
                        </InputGroup>
                      )}
                    />
                  </CustomFieldLayout>
                </Col>
              ) : (
                <Col xs={12} sm={6} key={field?.name}>
                  <div className="position-relative">
                    <CommonInputFields
                      label={field?.label}
                      errors={errors}
                      type={field?.type}
                      name={field?.name}
                      control={control}
                      onUseMemo={false}
                      {...field}
                      {...(field?.name === 'accountNo'
                        ? {
                            getSelectedValue: getSelectedValueAutoCom
                          }
                        : field?.name === 'accParent' &&
                            editItem?.accTypeId &&
                            editItem?.currencyInformationId
                          ? {
                              asyncOptionsUrl:
                                API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                `?isActive=true&typeId=${editItem?.accTypeId}&currencyInformationId=${editItem?.currencyInformationId}&glCode=`,
                              getSelectedValue: getSelectedValueParentGlName
                            }
                          : field?.name === 'accParent'
                            ? {
                                asyncOptionsUrl:
                                  API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                  `?isActive=true&glCode=`,
                                getSelectedValue: getSelectedValueParentGlName
                              }
                            : null)}
                    />
                    {field?.name === 'accParent' && (
                      <Button
                        className="position-absolute top-0 p-2"
                        variant="outline-primary"
                        style={{ right: 0 }}>
                        <BiSearch
                          size={25}
                          onClick={() => {
                            setShowModal(true);
                          }}
                        />
                      </Button>
                    )}
                  </div>
                </Col>
              )
            )}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <button
              type="reset"
              className="btn btn-danger mt-2"
              onClick={fnClear}
              disabled={!isDirty}>
              {CLEAR}
            </button>

            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              disabled={!isDirty}>
              {editItem?.id ? UPDATE : SUBMIT}
            </Button>
          </div>
        </form>
        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={'p'}
          getItemFromParentGlTable={getItemFromParentGlTable}
          status={true}
        />
      </div>
    </div>
  );
};
export default CreateOrUpdateParentGL;
const fields = [
  {
    label: 'Parent GL code',
    name: 'accParent',
    type: 'autocomplete',
    inputDisable: true,
    dataLabel: 'accountNo',
    dataValue: 'accountNo',
    placeholder: 'Enter Parent GL code',
    required: true
  },

  {
    label: 'GL Code',
    name: 'accountNo',
    type: 'autocomplete',
    placeholder: 'Enter GL code',
    asyncOptionsUrl:
      API.ChartOfParentAccountGetByGLCodeAndTypeId + '?isActive=true&glCode=',
    dataLabel: 'accountNo',
    dataValue: 'accountNo',
    required: true,
    disabled: true
  },
  {
    label: 'Parent GL Name',
    name: 'accParentName',
    type: 'text',
    placeholder: 'Parent GL Name',
    required: false,
    disabled: true
  },
  {
    label: 'GL Name',
    name: 'accName',
    type: 'text',
    placeholder: 'Enter GL name',
    required: true
  },

  {
    label: 'Account Type',
    name: 'accTypeId',
    type: 'dropdown',
    placeholder: 'Account Type',
    required: true,
    asyncOptionsUrl: API.GetDropdownForAccTypes,
    dataLabel: 'name',
    dataValue: 'id',
    disabled: true
  },
  {
    label: 'GL Level',
    name: 'accLevel',
    type: 'text',
    disabled: true,
    placeholder: 'GL level',
    required: false
  },
  {
    label: 'Currency',
    name: 'currencyCode',
    type: 'dropdown',
    asyncOptionsUrl: API.currencydropdownyear,
    dataLabel: 'code',
    dataValue: 'code',
    placeholder: 'Currency',
    required: true,
    disabled: true
  },

  {
    label: 'Status',
    name: 'accStatus',
    placeholder: 'Check Status',
    type: 'status'
  }
  // Add more field objects for other types (daterange, select, radio, checkbox) here
];
