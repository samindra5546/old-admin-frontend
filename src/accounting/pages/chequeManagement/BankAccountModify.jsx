import React from 'react';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import CommonInputFields from '../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import chequeMgmtBankAccountAddSchema from '../../components/centralconfiguration/validation/chequeMgmtBankAccountAddSchema';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';

const BankAccountModify = () => {
  const { MOTHER_MENU, BANK_ACC, BANK_MODIFY_CREATE, BANK_MODIFY_UPDATE } =
    BREADCRUMB_TEXT.chequeManagement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const ACCOUNT_INFO = location.state?.data;

  // console.log(ACCOUNT_INFO);

  // Get all bank list
  const { data: BankDropDown } = useGET(API.DROPDOWN_BANK);

  // Get all account type list
  const { data: AccountDropDown } = useGET(API.DROPDOWN_ACCOUNT_TYPES);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(chequeMgmtBankAccountAddSchema),
    values: {
      bankId: ACCOUNT_INFO?.bankId,
      bankBranchId: ACCOUNT_INFO?.bankBranchId,
      bankAccountTypeId: ACCOUNT_INFO?.bankAccountTypeId,
      chartofAccountId: ACCOUNT_INFO?.chartofAccountId,
      bankAccountNo: ACCOUNT_INFO?.bankAccountNo,
      bankAccountName: ACCOUNT_INFO?.bankAccountName
    }
  });

  // Get all bank branch list
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`
  );

  const onSubmit = (data) => {
    if (MODE === 'create') AddAccount(data);
    else {
      data.id = ACCOUNT_INFO?.id;
      UpdateAccount(data);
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
      setValue('chartofAccountId', ACCOUNT_INFO?.chartofAccountId);
      setValue('bankAccountNo', ACCOUNT_INFO?.bankAccountNo);
      setValue('bankAccountName', ACCOUNT_INFO?.bankAccountName);
      setValue('accountNo', ACCOUNT_INFO?.accountNo);
    } else {
      reset();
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
  const handleBankInfo = (e) => {
    const { value } = e.target;
    const regex = /^[0-9]+$/;
    if (regex.test(value)) {
      setValue('bankAccountNo', value);
    } else {
      setValue('bankAccountNo', value.slice(0, -1));
    }
  };
  return (
    <>
      <PageTitle
        motherMenu={`${MOTHER_MENU}`}
        activeMenu={BANK_ACC}
        isBack
        subMenus={[MODE === 'update' ? BANK_MODIFY_UPDATE : BANK_MODIFY_CREATE]}
      />

      {/* <div ref={inputFormRef} /> */}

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
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-bankId">
                          Bank Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <ReactSelectInputController
                            control={control}
                            name={'bankId'}
                            options={
                              BankDropDown?.data?.map((item) => ({
                                id: item.id,
                                name: item.name
                              })) ?? []
                            }
                          />
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-bankAccountTypeId">
                          Account Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-bankAccountTypeId"
                            name="val-bankAccountTypeId"
                            {...register('bankAccountTypeId')}
                            // onChange={(e) => {
                            //   setOrgId(e.target.value);
                            //   if (e?.target?.value) {
                            //     clearErrors('bankAccountTypeId');
                            //   }
                            // }}
                          >
                            <option value={''} hidden>
                              Please Select Account Type
                            </option>
                            {AccountDropDown?.data?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bankAccountTypeId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-bankAccountNo">
                          Account Number
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-bankAccountNo"
                            name="val-bankAccountNo"
                            placeholder="Enter Account Number"
                            {...register('bankAccountNo')}
                            onChange={handleBankInfo}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bankAccountNo?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-bankBranchId">
                          Branch Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <ReactSelectInputController
                            control={control}
                            name={'bankBranchId'}
                            options={
                              BranchDropDown?.data?.map((item) => ({
                                id: item.id,
                                name: item.name
                              })) ?? []
                            }
                          />
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-chartofAccountId">
                          Subsidiary Ledger
                          <span className="text-danger">&nbsp;*</span>
                        </label>

                        <div className="col-lg-6">
                          <div className="position-relative">
                            <CommonInputFields
                              errors={errors}
                              type={'autocomplete'}
                              name={`accountNo`}
                              asyncOptionsUrl={
                                API.DROPDOWN_SUB_GL_CODE + '?glCode='
                              }
                              dataLabel="accountNo"
                              dataValue="accountNo"
                              control={control}
                              inputDisable={true}
                              placeholder={'Enter Subsidiary Ledger'}
                              getSelectedValue={(obj) =>
                                setValue('chartofAccountId', obj?.id)
                              }
                              defaultValue={ACCOUNT_INFO?.accountNo}
                            />
                            {errors && (
                              <p className="text-danger">
                                {errors.chartofAccountId?.message}
                              </p>
                            )}
                            {/* <Button
                              className="position-absolute top-0 p-2"
                              variant="outline-primary"
                              style={{ right: 0 }}>
                              <BiSearch
                                size={25}
                                onClick={() => {
                                  setShowModal(true);
                                  setModalName(
                                    `transactionDetailsGlobals.${index}`
                                  );
                                }}
                              />
                            </Button> */}
                          </div>
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-bankAccountName">
                          Account Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-bankAccountName"
                            name="val-bankAccountName"
                            placeholder="Enter Account Name"
                            {...register('bankAccountName')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bankAccountName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={
                              addAccountInProgress || updateAccountInProgress
                            }>
                            {MODE === 'create' ? 'Save' : 'Update'}
                          </button>

                          <button
                            type="button"
                            onClick={fnClear}
                            className="btn btn-danger">
                            Reset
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

