import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { useNavigate, useLocation } from 'react-router-dom';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import chequeMgmtBankBranchAddSchema from '../../components/centralconfiguration/validation/chequeMgmtBankBranchAddSchema';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
//CRUD HOOKS
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useGET from '../../hooks/use-get.hook';
import Swal from 'sweetalert2';
import errorMessageHandler from '../../hooks/errorMessageHandler';

const BankBranchModify = () => {
  const { MOTHER_MENU, BANK_BRANCH, BANK_MODIFY_CREATE, BANK_MODIFY_UPDATE } =
    BREADCRUMB_TEXT.chequeManagement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const BRANCH_INFO = location.state?.data;

  const onSuccess = (message) => {
    notifySuccess(message);
    // modalClose();
    // refetch();
    fnClear();
    navigate(-1);
  };

  const fnClear = () => {
    if (MODE === 'update') {
      setValue('bankName', BRANCH_INFO?.bankName);
      setValue('branchName', BRANCH_INFO?.branchName);
      setValue('email', BRANCH_INFO?.email);
      setValue('fax', BRANCH_INFO?.fax);
      setValue('landPhoneNo', BRANCH_INFO?.landPhoneNo);
      setValue('mobileNo', BRANCH_INFO?.mobileNo);
      setValue('postalCode', BRANCH_INFO?.postalCode);
      setValue('swiftCode', BRANCH_INFO?.swiftCode);
      setValue('website', BRANCH_INFO?.website);
      setValue('bankId', BRANCH_INFO?.bankId);
      setValue('address', BRANCH_INFO?.address);
    } else {
      reset();
    }
  };

  //Create Bank Branch
  const addBankBranchEndPint = API.ADD_BANK_BRANCH;
  const { mutate: AddBranch, isLoading: addBranchInProgress } = usePost(
    addBankBranchEndPint,
    onSuccess,
    errorMessageHandler
  );

  //Update Bank
  const bankBranchUpdateEndpoint = API.UPDATE_BANK_BRANCH;
  const { mutate: UpdateBranch, isLoading: updateBranchInProgress } = usePut(
    bankBranchUpdateEndpoint,
    onSuccess
  );

  // Get all bank list
  const { data: BankDropDown } = useGET(API.DROPDOWN_BANK);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(chequeMgmtBankBranchAddSchema(BankDropDown)),
    // defaultValues: {
    //   isActive: true
    // },

    values: {
      bankName: BRANCH_INFO?.bankName,
      branchName: BRANCH_INFO?.branchName,
      email: BRANCH_INFO?.email,
      fax: BRANCH_INFO?.fax,
      landPhoneNo: BRANCH_INFO?.landPhoneNo,
      mobileNo: BRANCH_INFO?.mobileNo,
      postalCode: BRANCH_INFO?.postalCode,
      swiftCode: BRANCH_INFO?.swiftCode,
      website: BRANCH_INFO?.website,
      bankId: BRANCH_INFO?.bankId,
      address: BRANCH_INFO?.address
    }
  });

  const onSubmit = (data) => {
    if (MODE === 'create') AddBranch(data);
    else {
      data.id = BRANCH_INFO?.id;
      UpdateBranch(data);
    }
  };

  return (
    <>
      <PageTitle
        motherMenu={`${MOTHER_MENU}`}
        activeMenu={BANK_BRANCH}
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
                Bank Branch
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
                          htmlFor="val-branchName">
                          Branch Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-branchName"
                            name="val-branchName"
                            placeholder="Enter Branch Name"
                            autoComplete={'val-branchName'}
                            {...register('branchName')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.branchName?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-swiftCode">
                          Bank Swift Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-swiftCode"
                            name="val-swiftCode"
                            placeholder="Enter Bank Swift Code"
                            {...register('swiftCode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.swiftCode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-postalCode">
                          Postal Code
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-postalCode"
                            name="val-postalCode"
                            placeholder="Enter Postal Code "
                            {...register('postalCode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.postalCode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-mobileNo">
                          Mobile Number
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-mobileNo"
                            name="val-mobileNo"
                            placeholder="Enter Contact Mobile Number"
                            {...register('mobileNo')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.mobileNo?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-fax">
                          Fax
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-fax"
                            name="val-fax"
                            placeholder="Enter Fax Number"
                            {...register('fax')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.fax?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-bankId">
                          Bank Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          {/* <select
                            className="form-select"
                            id="val-bankId"
                            name="val-bankId"
                            {...register('bankId')}
                            onChange={(e) => {
                              setOrgId(e.target.value);
                              if (e?.target?.value) {
                                clearErrors('bankId');
                              }
                            }}>
                            <option value={''} hidden>
                              Please Select Bank
                            </option>
                            {BankDropDown?.data?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select> 
                           {errors && (
                            <p className="text-danger m-0">
                              {errors.bankId?.message}
                            </p>
                          )} */}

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
                          htmlFor="val-address">
                          Address
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-address"
                            name="val-address"
                            placeholder="Enter Postal Address"
                            {...register('address')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.address?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-landPhoneNo">
                          Land Phone
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-landPhoneNo"
                            name="val-landPhoneNo"
                            placeholder="Enter Landphone Number"
                            {...register('landPhoneNo')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.landPhoneNo?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-email">
                          Email
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-email"
                            name="val-email"
                            placeholder="Enter Contact Email"
                            {...register('email')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.email?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-website">
                          Web
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-website"
                            name="val-website"
                            placeholder="Enter Website Address "
                            {...register('website')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.website?.message}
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
                              addBranchInProgress || updateBranchInProgress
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

export default BankBranchModify;

