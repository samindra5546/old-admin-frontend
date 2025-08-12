//hook
import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import usePost from '../../../hooks/use-post.hook';
import SearchModal from '../../common/SearchModal';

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
// import usePut from '../../../hooks/use-put.hook';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import { allowOnlyIntegerNumber } from '../../../utils/commonFunc';
import { FORM_TEXTS } from '../../../utils/formText';
import SubParentGlValidationSchema from '../validation/sub-parent-gl-validation-schema';

const CreateOrUpdateSubsidiaryGL = ({ closeBtn, refetch }) => {
  const [showModal, setShowModal] = useState(false);
  const [showReconFor, setShowReconFor] = useState(false);
  const [fetchedId, setFetchedId] = useState('');

  const accountTypeId = {
    asset: 1,
    liability: 2,
    equity: 3,
    income: 4,
    expense: 5
  };

  const setAccountType = (checkVal) => {
    const incomeStatementId = 1;
    const balanceSheetId = 2;

    if (
      checkVal === accountTypeId?.asset ||
      checkVal === accountTypeId?.liability ||
      checkVal === accountTypeId?.equity
    ) {
      return balanceSheetId;
    } else if (
      checkVal === accountTypeId?.income ||
      checkVal === accountTypeId?.expense
    ) {
      return incomeStatementId;
    } else return null;
  };

  const {
    data,
    isLoading: lastLoading,
    isError: fetchError,
    refetch: digitSumFetch
  } = useGET(
    API.SUBSIDIARY_DIGIT_SUM + `?ChartOfParentAccountId=` + fetchedId,
    null,
    fetchedId ? true : false
  );

  // All Function
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchema),
    defaultValues: {
      accNo: '',
      accName: '',
      accountNo: '',
      accLevel: '',
      accParent: '',
      accParentName: '',
      accTypeId: '',
      accCurrCode: '',
      accStatus: true,
      actualAccountNo: '',
      allowManualTransaction: true,
      allowAutoTransaction: true,
      branchConsolidation: 'consolidate',
      currencyInformationId: '',
      chartOfParentAccountId: '',
      description: '',
      isReconGL: false,
      isOpenItem: true,
      reconGLFor: '',
      statementType: null,
      cfsparentId: null,
      accountCategoryId: null
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closeBtn();
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  useEffect(() => {
    setValue('accNo', data?.data, { shouldDirty: true });
  }, [data]);
  const parentGlCode = watch('accParent');

  useEffect(() => {
    if (parentGlCode == '') {
      setValue('accNo', '', { shouldDirty: true });
    }
  }, [parentGlCode]);

  const getItemFromParentGlTable = (obj) => {
    setValue('statementType', setAccountType(obj?.accTypeId), {
      shouldDirty: true
    });
    obj?.accountNo &&
      setValue('accParent', obj?.accountNo, { shouldDirty: true });

    setValue('accTypeId', obj?.accTypeId, { shouldDirty: true });
    setValue('accCurrCode', obj?.currencyCode, { shouldDirty: true });
    setValue('currencyInformationId', obj?.currencyInformationId, {
      shouldDirty: true
    });
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    setFetchedId(obj?.id);

    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  // add sub gl
  const { mutate, isLoading } = usePost(API.AddChartOfAccount, onSuccess);

  // update sub gl
  // const updateParentGlEndPoint = API.UpdateChartOfParentAccount;
  // const { mutate: parentGlUpdatedData, isLoading: isloadingUpdate } = usePut(
  //   updateParentGlEndPoint,
  //   onSuccess
  // );

  const isReconAccount = watch('isReconGL');

  const { data: ReconGLForDD } = useGET(API.RECON_GL_FOR_DD);

  useEffect(() => {
    if (isReconAccount) {
      setValue('allowManualTransaction', false, { shouldDirty: true });
      setValue('reconGLFor', '', { shouldDirty: true });
      setShowReconFor(true);
    } else {
      setValue('reconGLFor', '', { shouldDirty: true });
      setShowReconFor(false);
    }
  }, [isReconAccount]);

  const _handleSubmit = (data) => {
    // editItem?.id ? parentGlUpdatedData(data) :
    const formData = {
      ...data,
      statementType: parseInt(data?.statementType) ?? 0
    };
    // console.log(formData);
    mutate(formData);
  };

  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });
  };

  const getSelectedValueAccountId = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value, { shouldDirty: true });
      });
  };

  const getSelectedValueParentGlName = (obj) => {
    setValue('statementType', setAccountType(obj?.accTypeId), {
      shouldDirty: true
    });
    setValue('accTypeId', obj?.accTypeId, { shouldDirty: true });
    setValue('accCurrCode', obj?.currencyCode, { shouldDirty: true });
    setValue('currencyInformationId', obj?.currencyInformationId, {
      shouldDirty: true
    });
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    setFetchedId(obj?.id);

    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const getSelectedValueCurrency = (obj) => {
    setValue('currencyInformationId', obj?.id, { shouldDirty: true });
  };
  const accParentWatch = watch('accParent');
  const accNoWatch = watch('accNo');

  const getActualGlCode = async () => {
    if (
      !accParentWatch ||
      !accNoWatch ||
      accParentWatch.length !== 5 ||
      accNoWatch.length < 3 ||
      accNoWatch.length > 6
    ) {
      setValue('accountNo', '', { shouldDirty: true });
      setValue('actualAccountNo', '', { shouldDirty: true });
      return;
    }

    const res = await accountingAxiosInstance.get(
      API.GetActualSubGLCode + '000' + accParentWatch + accNoWatch
    );

    if (res?.data) {
      setValue('accountNo', '000' + accParentWatch + accNoWatch, {
        shouldDirty: true
      });
      setValue('actualAccountNo', res?.data, { shouldDirty: true });
    }
  };

  useEffect(() => {
    getActualGlCode();
  }, [accParentWatch, accNoWatch]);

  // Function to check if a date is weekend
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, 'EEE');
    return !weekend.includes(abbreviatedDayName);
  };

  // form text
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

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
      label: 'GL Name',
      name: 'accName',
      type: 'text',
      placeholder: 'Enter GL Name',
      // disabled: true,
      required: true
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
      label: 'GL Level',
      name: 'accLevel',
      type: 'text',
      disabled: true,
      placeholder: 'GL level',
      required: false
    },
    {
      label: 'Recon Account',
      name: 'isReconGL',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Manual Transaction',
      name: 'allowManualTransaction',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Recon For',
      name: 'reconGLFor',
      type: 'dropdown',
      placeholder: 'Recon For',
      // required: true,
      // asyncOptionsUrl: API.RECON_GL_FOR_DD,
      dataLabel: 'name',
      dataValue: 'code',
      options: ReconGLForDD?.data
      // options: [
      //   { name: 'Vendor', value: 'Vendor' },
      //   { name: 'Customer', value: 'Customer' },
      //   { name: 'Bank', value: 'Bank' }
      // ]
    },
    {
      label: 'Auto Transaction',
      name: 'allowAutoTransaction',
      required: true,
      type: 'booleanRadio'
    },
    // {
    //   label: 'Opening Balance',
    //   name: 'openingBalance',
    //   type: 'number',
    //   placeholder: 'Enter Opening Balance Amount'
    //   // disabled: true,
    //   // required: true
    // },
    {
      label: 'Open Item',
      name: 'isOpenItem',
      // required: true,
      type: 'booleanRadio'
    },
    // {
    //   label: 'Opening Date',
    //   name: 'openingDate',
    //   type: 'datePicker',
    //   // placeholder: 'Enter TXN Date',
    //   // disabled: true,
    //   // required: true
    // },
    {
      label: 'Status',
      name: 'accStatus',
      type: 'status',
      required: true
    },
    {
      label: 'Statement Type',
      name: 'statementType',
      type: 'dropdown',
      placeholder: 'Select One',
      required: true,
      // asyncOptionsUrl: API.DropdownForAccount,
      dataLabel: 'name',
      dataValue: 'id',
      disabled: true,
      options: [
        { name: 'Income Statement', id: 1 },
        { name: 'Balance Sheet', id: 2 }
      ]
    },
    {
      label: 'Branch Consolidation',
      name: 'branchConsolidation',
      type: 'dropdown',
      disabled: true,
      placeholder: 'Select Consolidation',
      required: true,
      options: [
        { label: 'Consolidate', value: 'consolidate' },
        { label: 'Only Head Office', value: 'branch' }
      ],
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Description',
      name: 'description',
      type: 'textarea',
      // disabled: true,
      placeholder: 'Enter Description'
      // required: false
    }
  ];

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
                              if (e.target.value.length > 6) {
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
                  {field?.name === 'reconGLFor' ? (
                    <CommonInputFields
                      label={field?.label}
                      errors={errors}
                      type={field?.type}
                      name={field?.name}
                      placeholder={field?.placeholder}
                      control={control}
                      dataLabel={field?.dataLabel}
                      dataValue={field?.dataValue}
                      options={field?.options}
                      {...(showReconFor
                        ? { required: true, disabled: false }
                        : { required: false, disabled: true })}
                    />
                  ) : field?.name === 'allowManualTransaction' ? (
                    <CommonInputFields
                      label={field?.label}
                      errors={errors}
                      type={field?.type}
                      name={field?.name}
                      control={control}
                      required={field?.required}
                      {...(showReconFor
                        ? { disabled: true }
                        : { disabled: false })}
                    />
                  ) : (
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
                                      getSelectedValueParentGlName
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
                  )}
                </Col>
              )
            )}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <button
              type="reset"
              disabled={!isDirty}
              className="btn btn-danger mt-2"
              onClick={() => reset()}>
              {CLEAR}
            </button>

            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              disabled={!isDirty}>
              {SUBMIT}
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

export default CreateOrUpdateSubsidiaryGL;

