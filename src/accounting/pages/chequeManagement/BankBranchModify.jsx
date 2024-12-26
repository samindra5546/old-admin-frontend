import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
// import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import chequeMgmtBankBranchAddSchema from '../../components/centralconfiguration/validation/chequeMgmtBankBranchAddSchema';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
// import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
// import Swal from 'sweetalert2';
import CommonInputFields from '../../components/common/CommonInputFields';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import {
  allowOnlyFaxNumber,
  allowOnlyIntegerNumber,
  // allowOnlyIntegerNumber,
  allowOnlyPhoneNumber
} from '../../utils/commonFunc';
import detectFormChange from '../../utils/detectFormChange';

const BankBranchModify = () => {
  const { MOTHER_MENU, BANK_BRANCH, BANK_MODIFY_CREATE, BANK_MODIFY_UPDATE } =
    BREADCRUMB_TEXT.chequeManagement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const BRANCH_INFO = location.state?.data;

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
    navigate(-1);
  };

  const fnClear = () => {
    // if (MODE === 'update') {
    //   setValue('branchName', BRANCH_INFO?.branchName);
    //   setValue('email', BRANCH_INFO?.email);
    //   setValue('fax', BRANCH_INFO?.fax);
    //   setValue('landPhoneNo', BRANCH_INFO?.landPhoneNo);
    //   setValue('mobileNo', BRANCH_INFO?.mobileNo);
    //   setValue('postalCode', BRANCH_INFO?.postalCode);
    //   setValue('routingNumber', BRANCH_INFO?.routingNumber);
    //   setValue('website', BRANCH_INFO?.website);
    //   setValue('bankId', BRANCH_INFO?.bankId);
    //   setValue('address', BRANCH_INFO?.address);
    // } else {
    reset();
    // }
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
    handleSubmit,
    // setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(chequeMgmtBankBranchAddSchema(BankDropDown)),
    values: {
      branchName: BRANCH_INFO?.branchName,
      email: BRANCH_INFO?.email,
      fax: BRANCH_INFO?.fax,
      landPhoneNo: BRANCH_INFO?.landPhoneNo,
      mobileNo: BRANCH_INFO?.mobileNo,
      postalCode: BRANCH_INFO?.postalCode,
      routingNumber: BRANCH_INFO?.routingNumber,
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

  const fields = [
    {
      name: 'branchName',
      label: 'Branch Name',
      placeholder: 'Enter Branch Name',
      required: true,
      type: 'text'
    },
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
      name: 'routingNumber',
      label: 'Bank Routing Number',
      placeholder: 'Enter Bank Routing Number',
      required: true,
      type: 'text'
    },
    {
      name: 'postalCode',
      label: 'Postal Code',
      placeholder: 'Enter Postal Code',
      required: false,
      type: 'text'
    },
    {
      name: 'mobileNo',
      label: 'Mobile Number',
      placeholder: 'Enter Contact Mobile Number',
      required: false,
      type: 'text'
    },
    {
      name: 'fax',
      label: 'Fax',
      placeholder: 'Enter Fax Number',
      required: false,
      type: 'text'
    },
    {
      name: 'landPhoneNo',
      label: 'Land Phone Number',
      placeholder: 'Enter Land Phone Number',
      required: false,
      type: 'text'
    },
    {
      name: 'email',
      label: 'Email',
      placeholder: 'Enter Contact Email',
      required: false,
      type: 'text'
    },
    {
      name: 'website',
      label: 'Web',
      placeholder: 'Enter Website Address',
      required: false,
      type: 'text'
    },
    {
      name: 'address',
      label: 'Address',
      placeholder: 'Enter Postal Address',
      required: true,
      type: 'textarea'
    }
  ];

  // const handleSearchableDropdown = (data, field) => {
  //   console.log(data);
  //   console.log(field);
  // };

  const watchedValues = watch();
  const { bankName = '', id = '', ...rest } = BRANCH_INFO || {};
  const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    const isValueChanged = detectFormChange(watchedValues, rest);
    setIsFormChanged(isValueChanged);
  }, [watchedValues, BRANCH_INFO]);

  return (
    <>
      <PageTitle
        motherMenu={`${MOTHER_MENU}`}
        activeMenu={BANK_BRANCH}
        isBack
        subMenus={[MODE === 'update' ? BANK_MODIFY_UPDATE : BANK_MODIFY_CREATE]}
      />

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
                    {fields.map((field, index) => (
                      <div className="col-xl-6" key={index}>
                        <CommonInputFields
                          key={index}
                          label={field?.label}
                          name={field?.name}
                          type={field?.type}
                          placeholder={field?.placeholder}
                          required={field?.required}
                          // disabled={field?.disabled}
                          control={control}
                          errors={errors}
                          {...(field?.name === 'mobileNo' && {
                            onKeyPress: allowOnlyPhoneNumber
                          })}
                          {...(field?.name === 'fax' && {
                            onKeyPress: allowOnlyFaxNumber
                          })}
                          {...(field?.name === 'routingNumber' && {
                            onKeyPress: allowOnlyIntegerNumber
                          })}
                          {...(field?.name === 'landPhoneNo' && {
                            onKeyPress: allowOnlyPhoneNumber
                          })}
                          {...(field?.type === 'searchableDropdown' && {
                            isClearable: field?.isClearable,
                            labelKey: field?.dataLabel,
                            valueKey: field?.dataValue,
                            options: field?.options
                            // onChangeHandler: (data) =>
                            //   handleSearchableDropdown(data, field)
                          })}
                        />
                      </div>
                    ))}

                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-3">
                          <button
                            type="button"
                            onClick={fnClear}
                            className="btn btn-danger"
                            disabled={
                              !isFormChanged ||
                              addBranchInProgress ||
                              updateBranchInProgress
                            }>
                            Reset
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={
                              !isFormChanged ||
                              addBranchInProgress ||
                              updateBranchInProgress
                            }>
                            {MODE === 'create' ? 'Save' : 'Update'}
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

