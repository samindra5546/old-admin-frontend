import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import chequeMgmtBankAccountAddSchema from '../../components/centralconfiguration/validation/chequeMgmtBankAccountAddSchema';
import CommonInputFields from '../../components/common/CommonInputFields';
import SearchModal from '../../components/common/SearchModal';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { allowOnlyIntegerNumberWithPasting } from '../../utils/commonFunc';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import detectFormChange from '../../utils/detectFormChange';
import { FORM_TEXTS } from '../../utils/formText';

const BankAccountModify = () => {
  const [showModal, setShowModal] = useState(false);

  const { MOTHER_MENU, BANK_ACC, BANK_MODIFY_CREATE, BANK_MODIFY_UPDATE } =
    BREADCRUMB_TEXT.chequeManagement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const ACCOUNT_INFO = location.state?.data;

  const {
    BankDropDown = [],
    AccountForDropDown = [],
    AccountDropDown = []
  } = ACCOUNT_INFO;

  const {
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(chequeMgmtBankAccountAddSchema),
    defaultValues: {
      bankId: ACCOUNT_INFO?.bankId || null,
      bankBranchId: ACCOUNT_INFO?.bankBranchId || null,
      accountFor: ACCOUNT_INFO?.accountFor || null,
      bankAccountName: ACCOUNT_INFO?.bankAccountName || '',
      bankAccountNo: ACCOUNT_INFO?.bankAccountNo || '',
      chartofAccountId: ACCOUNT_INFO?.chartofAccountId || null,
      chartofAccountName: ACCOUNT_INFO?.chartofAccountName || '',
      accountNo: ACCOUNT_INFO?.accountNo || '',
      bankAccountTypeId: ACCOUNT_INFO?.bankAccountTypeId || null
    }
  });

  // Get all bank branch list
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`,
    null,
    !!watch('bankId')
  );

  const onSubmit = (data) => {
    const {
      bankId,
      bankBranchId,
      chartofAccountId,
      bankAccountTypeId,
      bankAccountNo,
      bankAccountName,
      accountFor
    } = data;

    const formData = {
      bankId: parseInt(bankId),
      bankBranchId: parseInt(bankBranchId),
      chartofAccountId: parseInt(chartofAccountId),
      bankAccountTypeId: parseInt(bankAccountTypeId),
      accountFor: parseInt(accountFor),
      bankAccountNo,
      bankAccountName
    };

    if (MODE === 'create') AddAccount(formData);
    else {
      formData.id = ACCOUNT_INFO?.id;
      UpdateAccount(formData);
    }
  };

  // const watchedValues = watch();
  const {
    id = '',
    bankAccountTypeName = '',
    bankName = '',
    bankBranchName = '',
    ...rest
  } = ACCOUNT_INFO || {};

  // const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    // const isValueChanged = detectFormChange(watchedValues, rest);
    // setIsFormChanged(isValueChanged);

    if (ACCOUNT_INFO?.accountFor)
      isItGateway(ACCOUNT_INFO?.accountFor)
        ? (enableAlphanumericInput.current = true)
        : (enableAlphanumericInput.current = false);
  }, [ACCOUNT_INFO]);

  function handleCloseModal() {
    setShowModal(false);
  }

  const enableAlphanumericInput = useRef(false);

  const isItGateway = (id) => {
    if (!id) return;
    const isGateway = AccountForDropDown?.data?.some(
      (item) => item?.id === id && item?.name?.toLowerCase() === 'gateway'
    );

    return isGateway;
  };

  const handleSearchableDropdown = (data, field) => {
    if (field?.name === 'bankId' && !data) setValue('bankId', null);
    if (field?.name === 'bankId') setValue('bankBranchId', null);

    if (field?.name === 'accountFor') {
      setValue('bankAccountNo', null);
      isItGateway(data?.id)
        ? (enableAlphanumericInput.current = true)
        : (enableAlphanumericInput.current = false);
    }
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
    navigate(-1);
  };

  const fnClear = () => {
    if (MODE === 'update') {
      setValue('bankId', ACCOUNT_INFO?.bankId);
      setValue('bankBranchId', ACCOUNT_INFO?.bankBranchId);
      setValue('bankAccountTypeId', ACCOUNT_INFO?.bankAccountTypeId);
      setValue('accountFor', ACCOUNT_INFO?.accountFor);
      setValue('chartofAccountId', ACCOUNT_INFO?.chartofAccountId);
      setValue('bankAccountNo', ACCOUNT_INFO?.bankAccountNo);
      setValue('bankAccountName', ACCOUNT_INFO?.bankAccountName);
      setValue('accountNo', ACCOUNT_INFO?.accountNo);
      isItGateway(ACCOUNT_INFO?.accountFor)
        ? (enableAlphanumericInput.current = true)
        : (enableAlphanumericInput.current = false);
    } else {
      reset();
      enableAlphanumericInput.current = false;
    }
  };

  //Create Bank Branch
  const addBankBranchEndPint = API.ADD_BANK_ACCOUNT;
  const { mutate: AddAccount, isLoading: addAccountInProgress } = usePost(
    addBankBranchEndPint,
    onSuccess
  );

  //Update Bank
  const bankBranchUpdateEndpoint = API.UPDATE_BANK_ACCOUNT;
  const { mutate: UpdateAccount, isLoading: updateAccountInProgress } = usePut(
    bankBranchUpdateEndpoint,
    onSuccess
  );

  // const handleBankInfo = (e) => {
  //   const { value } = e.target;
  //   const regex = /^[0-9]*$/;

  //   if (regex.test(value)) {
  //     setValue('bankAccountNo', value);
  //     clearErrors('bankAccountNo');
  //   } else {
  //     // setValue('bankAccountNo', value.slice(0, -1));
  //     clearErrors('bankAccountNo');
  //   }
  // };

  const fields = [
    {
      name: 'bankId',
      label: 'Bank Name',
      required: true,
      type: 'searchableDropdown',
      options: BankDropDown?.data,
      dataLabel: 'name',
      dataValue: 'id',
      isClearable: true
    },
    {
      name: 'bankBranchId',
      label: 'Branch Name',
      required: true,
      type: 'searchableDropdown',
      options: BranchDropDown?.data,
      dataLabel: 'name',
      dataValue: 'id',
      isClearable: true
    },
    {
      name: 'accountFor',
      label: 'Account For',
      required: true,
      type: 'searchableDropdown',
      options: AccountForDropDown?.data,
      dataLabel: 'name',
      dataValue: 'id',
      isClearable: true
    },
    {
      label: 'Account Name',
      name: 'bankAccountName',
      type: 'text',
      placeholder: 'Enter Account Name',
      required: true
    },
    {
      label: 'Account Number',
      name: 'bankAccountNo',
      type: 'text',
      placeholder: 'Enter Account Number',
      required: true
    },
    {
      label: 'Recon GL Code',
      name: 'accountNo',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      placeholder: 'Enter Recon GL Code',
      required: true
    },
    {
      label: 'GL Name',
      name: 'chartofAccountName',
      type: 'text',
      placeholder: 'Auto filled',
      required: true,
      disabled: true
    },

    {
      label: 'Account Type',
      name: 'bankAccountTypeId',
      type: 'dropdown',
      placeholder: 'Please Select Account Type',
      required: true,
      options: AccountDropDown?.data,
      dataLabel: 'name',
      dataValue: 'id'
    }
  ];

  return (
    <>
      <PageTitle
        motherMenu={`${MOTHER_MENU}`}
        activeMenu={BANK_ACC}
        isBack
        subMenus={[MODE === 'update' ? BANK_MODIFY_UPDATE : BANK_MODIFY_CREATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {MODE === 'update' ? BANK_MODIFY_UPDATE : BANK_MODIFY_CREATE}{' '}
                Bank Account
              </h4>
            </div>

            <div className="card-body">
              <div className="form-validation">
                <form
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    {fields.map((field, index) => (
                      <div
                        className={`${field?.type === 'autocomplete' ? 'position-relative col-xl-6' : 'col-xl-6'}`}
                        key={index}>
                        <CommonInputFields
                          key={index}
                          label={field?.label}
                          name={field?.name}
                          type={field?.type}
                          placeholder={field?.placeholder}
                          required={field?.required}
                          disabled={
                            field?.disabled ||
                            (field?.name === 'bankAccountNo' &&
                              !watch('accountFor'))
                          }
                          control={control}
                          errors={errors}
                          {...(field?.name === 'bankAccountNo' &&
                            !enableAlphanumericInput.current && {
                              onKeyDown: allowOnlyIntegerNumberWithPasting,
                              onPaste: allowOnlyIntegerNumberWithPasting
                            })}
                          {...(field?.type === 'searchableDropdown' && {
                            isClearable: field?.isClearable,
                            labelKey: field?.dataLabel,
                            valueKey: field?.dataValue,
                            options: field?.options ?? [],
                            onChangeHandler: (data) =>
                              handleSearchableDropdown(data, field)
                          })}
                          {...(field?.type === 'dropdown' && {
                            dataLabel: field?.dataLabel,
                            dataValue: field?.dataValue,
                            options: field?.options ?? []
                            // getSelectedValue: getSelectedValue
                          })}
                          {...(field?.type === 'autocomplete' && {
                            placeholder: field?.placeholder,
                            asyncOptionsUrl:
                              API.GlCode +
                              '?isReconGL=true&reconGLFor=bank&glCode=',
                            getSelectedValue: (obj) => {
                              if (!obj) {
                                setValue('chartofAccountId', '');
                                setValue('chartofAccountName', '');
                                return;
                              }

                              setValue('chartofAccountId', obj?.id);
                              setValue('chartofAccountName', obj?.accName);
                              clearErrors('chartofAccountId');
                            },
                            dataLabel: 'accountNo',
                            dataValue: 'accountNo',
                            onPasteAutoFill: true,
                            inputDisable: false
                          })}
                        />

                        {field?.type === 'autocomplete' && (
                          <Button
                            className="position-absolute top-0 p-2"
                            variant="outline-primary"
                            style={{ right: 15 }}
                            onClick={() => {
                              setShowModal(true);
                            }}>
                            <BiSearch size={25} />
                          </Button>
                        )}
                      </div>
                    ))}

                    <SearchModal
                      show={showModal}
                      onClose={handleCloseModal}
                      size={'lg'}
                      criteria={'c'}
                      getItemFromParentGlTable={(data) => {
                        if (!data) {
                          setValue('chartofAccountId', '');
                          setValue('chartofAccountName', '');
                          return;
                        }
                        setValue('accountNo', data?.accountNo);
                        setValue('chartofAccountId', data?.id);
                        setValue('chartofAccountName', data?.accName);
                        clearErrors('chartofAccountId');
                      }}
                      status={true}
                      customQuery="&isReconGL=true&reconGLFor=bank"
                    />

                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-3">
                          <button
                            type="button"
                            onClick={fnClear}
                            className="btn btn-danger"
                            disabled={
                              // !isFormChanged ||
                              addAccountInProgress || updateAccountInProgress
                            }>
                            Reset
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={
                              // !isFormChanged ||
                              addAccountInProgress || updateAccountInProgress
                            }>
                            {MODE === 'create'
                              ? FORM_TEXTS?.SUBMIT
                              : FORM_TEXTS?.UPDATE}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankAccountModify;

