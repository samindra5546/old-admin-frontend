import { useState, useEffect, useRef } from 'react';
import { API } from '../../../api/endpoints';
import CommonInputFields from '../../../components/common/CommonInputFields';
import AccReactSelectInputController from '../../../components/common/FormController/AccReactSelectInputController';
import useGET from '../../../hooks/use-get.hook';
import { Button } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import SearchModal from '../../../components/common/SearchModal';
import { postingKeyTypes } from '../../../utils/constants';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';

export const UpdateOperationForm = ({
  handleSubmit,
  onSubmit,
  control,
  disabledArr = [],
  btn = 'Update',
  loadingState = false,
  errors = {}
}) => {
  const serviceDropDown = [
    {
      name: 'Flight',
      id: 1
    },
    {
      name: 'Tour',
      id: 2
    },
    {
      name: 'Visa',
      id: 3
    },
    {
      name: 'TravelInsurance',
      id: 4
    },
    {
      name: 'GroupFare',
      id: 5
    },
    {
      name: 'MeetAndGreet',
      id: 6
    },
    {
      name: 'Hotel',
      id: 7
    },
    {
      name: 'Umrah',
      id: 8
    },
    {
      name: 'CashOnDelivery',
      id: 9
    }
  ];

  return (
    <div
      style={{ border: '1px solid white', borderRadius: '5px' }}
      className="p-3 mt-3">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <CommonInputFields
              name={'operationName'}
              placeholder="Operation Name"
              type={'text'}
              control={control}
              label={'Operation:'}
              // errors={errors}
            />
          </div>
          <div className="col-12">
            <CommonInputFields
              name={'operationCode'}
              placeholder="Operation Code"
              type={'text'}
              control={control}
              label={'Code:'}
              errors={errors}
            />
          </div>
          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Service:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={serviceDropDown}
                  name="serviceId"
                  // onInputChange={setTransactionId}
                  // isClearable
                  readOnly={disabledArr.includes('serviceId')}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loadingState}>
            {btn}
          </button>
        </div>
      </form>
    </div>
  );
};

export const UpdateVoucherTypeForm = ({
  handleSubmit,
  onSubmit,
  control,
  disabledArr = [],
  btn = 'Update',
  loadingState = false
}) => {
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  const { data: documentsDropdownList } = useGET(API.DOCUMENT_TYPES_DD);
  const DocumentsOptions =
    documentsDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  return (
    <div
      style={{ border: '1px solid white', borderRadius: '5px' }}
      className="p-3 mt-3">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <CommonInputFields
              name={'voucherName'}
              placeholder="Voucher Name"
              type={'text'}
              control={control}
              label={'Voucher:'}
              // errors={errors}
              // readOnly
            />
          </div>

          <div className="col-12">
            <CommonInputFields
              name={'code'}
              placeholder="Code"
              type={'text'}
              control={control}
              label={'Code:'}
              // errors={errors}
              // readOnly
            />
          </div>

          <div className="col-12 mb-3">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-operationId`}>
                  Document Type:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={DocumentsOptions}
                  name="voucherCategoryId"
                  // onInputChange={setTransactionId}
                  // isClearable
                  // readOnly={disabledArr.includes('operationId')}
                />
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-operationId`}>
                  Operation:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={OperationOptions}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                  readOnly={disabledArr.includes('operationId')}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loadingState}>
            {btn}
          </button>
        </div>
      </form>
    </div>
  );
};

export const UpdateVoucherTypeParticularForm = ({
  handleSubmit,
  onSubmit,
  control,
  watch,
  setValue,
  disabledArr = [],
  btn = 'Update',
  loadingState = false
}) => {
  //operations
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // voucher type dropdown list
  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}/?operationId=${watch('operationId') ?? ''}`
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // particular dropdown list
  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  //Posting Keys
  const { data: postingKeyList } = useGET(API.POSTING_KEYS_DD);
  const PostingKeyOptions =
    postingKeyList?.data?.map((item) => ({
      ...item,
      id: item.id,
      name: `${item.name}`
    })) ?? [];

  //SPGL
  const { data: spglList } = useGET(
    `${API.SP_CODE_DD}?spglTypeId=${watch('type')}`,
    null,
    !!watch('type')
  );
  const SpglOptions =
    spglList?.data?.map((item) => ({
      id: item.id,
      name: `(${item?.indicator}) ${item.name}`
    })) ?? [];

  // const TransactionTypeOption = [
  //   {
  //     name: 'Adjustment',
  //     id: 0
  //   },
  //   {
  //     name: 'Debit',
  //     id: 1
  //   },
  //   {
  //     name: 'Credit',
  //     id: 2
  //   }
  // ];

  const [apiCache, setApiCache] = useState(new Map());
  const [defaultValueOptions, setDefaultValueOptions] = useState([]);

  const setDynamicAccountList = (respData, __TYPE) => {
    const dynamicAccountList =
      respData?.length > 0
        ? respData.map((item) => {
            if (__TYPE === postingKeyTypes?.Vendor) {
              return {
                name: `${item?.supplierNumber} ${item?.supplierName}`,
                id: item?.id
              };
            }

            if (__TYPE === postingKeyTypes?.Customer) {
              return {
                name: `${item?.customerNumber} ${item?.customerName}`,
                id: item?.id
              };
            }

            if (__TYPE === postingKeyTypes?.Bank) {
              return {
                name: `${item?.code} ${item?.name}`,
                id: item?.id
              };
            }

            if (__TYPE === postingKeyTypes?.Gateway) {
              return {
                name: `${item?.code} ${item?.name}`,
                id: item?.id
              };
            }

            if (__TYPE === postingKeyTypes?.GL) {
              return {
                name: `${item?.accountNo} ${item?.accName}`,
                id: item?.id
              };
            }
          })
        : [];

    setDefaultValueOptions(dynamicAccountList);
  };

  const handleCheckboxField = async (data, field, preload = false) => {
    if (!preload) setValue(`defaultValue`, null);

    if (field !== 'isUsingDefault' || !data) return;

    const selectedPostingKey = {
      type: watch('type'),
      isSPGL: watch('isSPGL')
    };

    if (
      selectedPostingKey
      // && selectedPostingKey?.type !== postingKeyTypes?.GL
    ) {
      let reqURL = '';

      if (selectedPostingKey?.type === postingKeyTypes?.GL) {
        reqURL = `${API.GlCode}?allowedTransaction=A&getAll=true&isActive=true&isReconGL=false`;
      }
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
        setDynamicAccountList(cachedData, selectedPostingKey?.type);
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

        setDynamicAccountList(respData, selectedPostingKey?.type);
      } catch (error) {
        console.error('Error from API:', error);
        throw new Error('Error from API');
      }
    }
  };

  const hasInitialized = useRef(false);
  useEffect(() => {
    if (!hasInitialized.current) {
      if (watch('isUsingDefault')) {
        handleCheckboxField(true, 'isUsingDefault', true);
      }
      hasInitialized.current = true;
    }
  }, []);

  return (
    <div
      style={{ border: '1px solid white', borderRadius: '5px' }}
      className="p-3 mt-3">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-operationId`}>
                  Operation:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={OperationOptions}
                  name="operationId"
                  readOnly={disabledArr.includes('operationId')}
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-voucherTypeId`}>
                  Voucher:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={VoucherTypeOptions}
                  name="voucherTypeId"
                  readOnly={disabledArr.includes('voucherTypeId')}
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-voucherParticularId`}>
                  Particular:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={ParticularTypeOptions}
                  name="voucherParticularId"
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-transactionType`}>
                  Posting Key:
                </label>
              </div>

              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={PostingKeyOptions}
                  name="postingKeyId"
                  onChangeHandler={(data) => {
                    // console.log(data);
                    setValue('type', data?.type);
                    setValue('isSPGL', data?.isSPGL);
                    setValue('glIndicatorId', null);
                    setValue('isReceivedFromPayload', false);
                    setValue('isUsingDefault', false);
                    setValue('defaultValue', null);
                  }}
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-transactionType`}>
                  SPGL:
                </label>
              </div>

              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={SpglOptions}
                  name="glIndicatorId"
                  readOnly={!!!watch('isSPGL')}
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-isReceivedFromPayload`}>
                  From Payload:
                </label>
              </div>
              <div className="col-8">
                <CommonInputFields
                  name={'isReceivedFromPayload'}
                  type={'checkbox'}
                  control={control}
                  text={watch('isReceivedFromPayload') ? 'Yes' : 'No'}
                  disabled={!watch('postingKeyId')}
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-isUsingDefault`}>
                  Is Default:
                </label>
              </div>
              <div className="col-8">
                <CommonInputFields
                  name={'isUsingDefault'}
                  type={'checkbox'}
                  control={control}
                  text={watch('isUsingDefault') ? 'Yes' : 'No'}
                  disabled={!watch('postingKeyId')}
                  onChange={(fieldValue) =>
                    handleCheckboxField(fieldValue, 'isUsingDefault', false)
                  }
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-defaultValue`}>
                  Default Value:
                </label>
              </div>

              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={defaultValueOptions}
                  name="defaultValue"
                  readOnly={!!!watch('isUsingDefault')}
                  optionMaxWidth="400px"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loadingState}>
            {btn}
          </button>
        </div>
      </form>
    </div>
  );
};

export const UpdateCOAParticularForm = ({
  handleSubmit,
  onSubmit,
  control,
  setValue,
  btn = 'Update',
  loadingState = false
}) => {
  const [showModal, setShowModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');

  // particular dropdown list
  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // autocomplete value from modal-search
  const getItemFromModalTable = (obj) => {
    if (!obj) return;
    if (activeCategory === 'p') {
      setValue('chartOfParentAccountId', obj?.id);
      setValue('chartOfParentAccountName', obj?.accName); //e
      setValue('chartOfParentAccountNumber', obj?.accountNo); //e
    }
    if (activeCategory === 'c') {
      setValue('chartOfAccountId', obj?.id);
      setValue('chartOfAccountName', obj?.accName); //e
      setValue('chartOfAccountNumber', obj?.accountNo); //e
    }
  };

  const getSelectedValueGL = (obj) => {
    if (!obj) return;
    setValue('chartOfParentAccountId', obj?.id);
    setValue('chartOfParentAccountName', obj?.accName); //e
    setValue('chartOfParentAccountNumber', obj?.accountNo); //e
  };

  const getSelectedValueSubGL = (obj) => {
    if (!obj) return;
    setValue('chartOfAccountId', obj?.id);
    setValue('chartOfAccountName', obj?.accName); //e
    setValue('chartOfAccountNumber', obj?.accountNo); //e
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  return (
    <div
      style={{ border: '1px solid white', borderRadius: '5px' }}
      className="p-3 mt-3">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-voucherParticularId`}>
                  Particular:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={ParticularTypeOptions}
                  name="voucherParticularId"
                  readOnly
                />
              </div>
            </div>

            <div className="row mt-3 d-none">
              <div className="position-relative ">
                {/* <CommonInputFields
                  label={'GL:'}
                  type={'autocomplete'}
                  name={'chartOfParentAccountNumber'}
                  control={control}
                  onUseMemo={false}
                  placeholder={'Enter GL'}
                  dataLabel={'accountNo'}
                  dataValue={'accountNo'}
                  asyncOptionsUrl={
                    API.ChartOfParentAccountGetByGLCodeAndTypeId +
                    `?isActive=true&glCode=`
                  }
                  getSelectedValue={getSelectedValueGL}
                />

                <Button
                  className="position-absolute"
                  variant="outline-primary"
                  style={{ right: 15, top: 0, padding: 10 }}>
                  <BiSearch
                    size={20}
                    onClick={() => {
                      setShowModal(true);
                      setActiveCategory('p');
                    }}
                  />
                </Button> */}

                <CommonInputFields
                  label={'GL:'}
                  type={'text'}
                  name={'chartOfParentAccountNumber'}
                  control={control}
                  disabled
                />
              </div>
            </div>

            <div className="row d-none">
              <CommonInputFields
                label={'GL Name:'}
                type={'text'}
                name={'chartOfParentAccountName'}
                control={control}
                disabled
              />
            </div>

            <div className="row mt-3">
              <div className="position-relative ">
                <CommonInputFields
                  label={'Sub-GL:'}
                  type={'autocomplete'}
                  name={'chartOfAccountNumber'}
                  control={control}
                  placeholder={'Enter Sub-GL'}
                  onUseMemo={false}
                  dataLabel={'accountNo'}
                  dataValue={'accountNo'}
                  asyncOptionsUrl={
                    API.GlCode +
                    `?allowedTransaction=A&isActive=true&isReconGL=false&glCode=`
                  }
                  getSelectedValue={getSelectedValueSubGL}
                />

                <Button
                  className="position-absolute"
                  variant="outline-primary"
                  style={{ right: 15, top: 0, padding: 10 }}>
                  <BiSearch
                    size={20}
                    onClick={() => {
                      setShowModal(true);
                      setActiveCategory('c');
                    }}
                  />
                </Button>
              </div>
            </div>

            <div className="row ">
              <CommonInputFields
                label={'Sub-GL Name:'}
                type={'text'}
                name={'chartOfAccountName'}
                control={control}
                disabled
              />
            </div>

            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-isDefault`}>
                  Default:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={[
                    { id: 1, name: 'Yes' },
                    { id: 2, name: 'No' }
                  ]}
                  name="isDefault"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loadingState}>
            {btn}
          </button>
        </div>
      </form>

      <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        size={'lg'}
        criteria={activeCategory}
        getItemFromParentGlTable={getItemFromModalTable}
        status={true}
        hasScrollAnimation={false}
        customQuery="&isReconGL=false"
        {...(activeCategory === 'c' && { allowedTransaction: 'A' })}
      />
    </div>
  );
};

