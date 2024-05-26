//hook
import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import usePost from '../../../hooks/use-post.hook';
import SearchModal from '../../common/SearchModal';

//schema

//components
import { Button, Col, Form, InputGroup, Row } from 'react-bootstrap';
import CommonInputFields, {
  CustomFieldLayout
} from '../../common/CommonInputFields';

// APIs
import { API } from '../../../api/endpoints';

//icons
import { BiSearch } from 'react-icons/bi';

//notification toast
import { format } from 'date-fns';
import { useEffect } from 'react';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import useGET from '../../../hooks/use-get.hook';
import usePut from '../../../hooks/use-put.hook';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import { allowOnlyIntegerNumber } from '../../../utils/commonFunc';
import { FORM_TEXTS } from '../../../utils/formText';
import SubParentGlValidationSchema from '../validation/sub-parent-gl-validation-schema';

const CreateOrUpdateSubsidiaryGL = ({ closebtn, editItem, refetch }) => {
  const [showModal, setShowModal] = useState(false);

  // All Function
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchema),
    defaultValues: {
      accStatus: true,
      allowManualTransaction: true,
      allowAutoTransaction: true
    },
    values: editItem ?? null
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closebtn();
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    obj?.accountNo && setValue('accParent', obj?.accountNo);

    setValue('accTypeId', obj?.accTypeId);
    setValue('accCurrCode', obj?.currencyCode);
    setValue('currencyInformationId', obj?.currencyInformationId);
    setValue('chartOfParentAccountId', obj?.id);
    setValue('accParentName', obj?.accName);
    obj?.accLevel && setValue('accLevel', parseInt(obj?.accLevel) + 1);
  };

  // add sub gl
  const { mutate, isLoading } = usePost(API.AddChartofAccount, onSuccess);

  // update sub gl
  const updateParentGlEndPoint = API.UpdateChartOfParentAccount;
  const { mutate: parentGlUpdatedData, isLoading: isloadingUpdate } = usePut(
    updateParentGlEndPoint,
    onSuccess
  );

  const _handleSubmit = (data) => {
    editItem?.id ? parentGlUpdatedData(data) : mutate(data);
  };

  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value);
      });
  };

  const getSelectedValueAccountId = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value);
      });
  };

  const getSelectedValueParentGlName = (obj) => {
    setValue('accTypeId', obj?.accTypeId);
    setValue('accCurrCode', obj?.currencyCode);
    setValue('currencyInformationId', obj?.currencyInformationId);
    setValue('chartOfParentAccountId', obj?.id);
    setValue('accParentName', obj?.accName);
    obj?.accLevel && setValue('accLevel', parseInt(obj?.accLevel) + 1);
  };

  const getSelectedValueCurrency = (obj) => {
    setValue('currencyInformationId', obj?.id);
  };
  const accParentWatch = watch('accParent');
  const accNoWatch = watch('accNo');

  const getActualGlCode = async () => {
    if (
      !accParentWatch ||
      !accNoWatch ||
      accNoWatch.length !== 3 ||
      accParentWatch.length !== 5
    ) {
      setValue('accountNo', '');
      setValue('actualAccountNo', '');
      return;
    }
    const res = await accountingAxiosInstance.get(
      API.GetActualSubGLCode + '000' + accParentWatch + accNoWatch
    );
    if (res?.data) {
      setValue('accountNo', '000' + accParentWatch + accNoWatch);
      setValue('actualAccountNo', res?.data);
    }
  };

  // useEffect for set actual gl code base on various dependencies
  useEffect(() => {
    getActualGlCode();
  }, [accParentWatch, accNoWatch]);

  // Function to check if a date is weekend
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, 'EEE');
    return !weekend.includes(abbreviatedDayName);
  };

  const {
    data: transectiondate,
    isLoading: IsLoading,
    isError: IsError
  } = useGET(API.FinancialDateTransection);

  // form text
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.map((field) =>
              field?.name === 'accNo' ? (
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
                            000
                            {watch('accParent') ? watch('accParent') : ''}
                          </InputGroup.Text>
                          <Form.Control
                            value={value}
                            type="number"
                            onKeyPress={allowOnlyIntegerNumber}
                            onChange={(e) => {
                              if (e.target.value.length > 3) {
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
                      {...field}
                      {...(field?.name === 'accountNo'
                        ? { getSelectedValue: getSelectedValueAutoCom }
                        : field?.name === 'accCurrCode'
                          ? { getSelectedValue: getSelectedValueCurrency }
                          : field?.name === 'accountCategoryId'
                            ? {
                                getSelectedValue: getSelectedValueAccountId
                              }
                            : field?.name === 'accParent'
                              ? {
                                  asyncOptionsUrl:
                                    API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                    `?isActive=true&glCode=`,
                                  getSelectedValue:
                                    getSelectedValueParentGlName,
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
            <Button type="submit" variant="primary" className="mt-2">
              {editItem?.id ? UPDATE : SUBMIT}
            </Button>
            <button
              type="button"
              disabled={editItem?.id}
              className="btn btn-danger mt-2"
              onClick={() =>
                reset({
                  accountNo: '',
                  accLevel: '',
                  accName: '',
                  accStatus: true,
                  accNo: '',
                  branchConsolidation: '',
                  accParent: '',
                  accParentId: '',
                  accTypeId: '',
                  accCurrCode: '',
                  cfsparentId: '',
                  accountCategoryId: ''
                })
              }>
              {CLEAR}
            </button>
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
const fields = [
  {
    label: 'Parent GL Code',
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
    name: 'accNo',
    placeholder: 'GL code',
    required: true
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
    label: 'Actual GL Code',
    name: 'actualAccountNo',
    type: 'text',
    placeholder: 'GL code',
    disabled: true,
    required: true
  },
  {
    label: 'Account Category',
    name: 'accountCategoryId',
    type: 'dropdown',
    placeholder: 'Account Category',
    required: false,
    asyncOptionsUrl: API.DropdownForAccount,
    dataLabel: 'name',
    dataValue: 'id'
  },
  {
    label: 'Subsidiary Ledger',
    name: 'accName',
    type: 'text',
    placeholder: 'Enter Subsidiary Ledger',
    required: true
  },

  {
    label: 'Cash Flow Caption',
    name: 'cfsparentId',
    type: 'dropdown',
    placeholder: 'Select Cash Flow',
    required: true,
    asyncOptionsUrl: API.GetDropdownForCFSParentDetails,
    dataLabel: 'name',
    dataValue: 'id'
  },
  {
    label: 'Branch Consolidation',
    name: 'branchConsolidation',
    type: 'dropdown',
    placeholder: 'Select Consolidation',
    required: true,
    options: [
      { label: 'Consolidate', value: 'consolidate' },
      { label: 'Branch wise', value: 'branch' }
    ],
    dataLabel: 'label',
    dataValue: 'value'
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
    label: 'Currency',
    name: 'accCurrCode',
    type: 'dropdown',
    asyncOptionsUrl: API.currencydropdownyear,
    dataLabel: 'code',
    dataValue: 'code',
    placeholder: 'Currency',
    required: true,
    disabled: true
  },

  {
    label: 'Manual Transaction',
    name: 'allowManualTransaction',
    placeholder: 'Check Status',
    type: 'booleanRadio'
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
    label: 'Auto Transaction',
    name: 'allowAutoTransaction',
    placeholder: 'Check Status',
    type: 'booleanRadio'
  },
  {
    label: 'Status',
    name: 'accStatus',
    placeholder: 'Check Status',
    type: 'status'
  }

  // Add more field objects for other types (daterange, select, radio, checkbox) here
];

export default CreateOrUpdateSubsidiaryGL;
