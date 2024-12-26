import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePut from '../../../hooks/use-put.hook';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';

export const CreateOrUpdatePolicy = ({
  closebtn,
  title,
  edititem,
  refetch,
  handleEdit
}) => {
  const [currency, setCurrency] = useState('');
  // Get fetch policydropdown
  const { data: policydata } = useGET(API.policyDropdown);

  const fetchApiData = async (id) => {
    const PolicyByIdEndpoint = `${API.getPolicyId}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(PolicyByIdEndpoint);

      setValue(
        'branchId',
        response?.data?.data?.branchWisePolicyRules?.map((id) => {
          return { label: id?.branchName, value: id?.branchId };
        })
      );

      setValue('policyRuleId', policydata?.data[0]?.id);
    } catch (error) {
      //  throw new Error('Error fetching data from API')
      console.log('Error', error);
    }
  };

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    // defaultValues: {
    //   branchId: edititem
    //     ? edititem?.branchWisePolicyRules?.map((id) => {
    //         return { label: id?.branchName, value: id?.branchId };
    //       })
    //     : null,
    //   policyRuleId: edititem ? edititem?.id : null,
    // },
  });

  const { data } = useGET(
    API.Branchdropdownyear + '?isActive=true&includeHeadOffice=true'
  );

  let option = data?.data?.map((item) => ({
    label: item?.name,
    value: item?.id
  }));

  // policy create mutation
  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    closebtn();
    reset();
  };

  //update Policy
  const updatePolicy = API.getupdatePolicy;
  const { mutate: PolicydUpdate } = usePut(updatePolicy, onSuccess);

  const curencydefaultname = policydata?.data[0]?.name;

  const onSubmit = (data) => {
    let payload = {
      branchId: data?.branchId?.map((i) => parseInt(i.value)),
      policyRulesName: currency ? currency : curencydefaultname,
      policyRuleId: data?.policyRuleId
    };
    PolicydUpdate(payload);
  };

  // clear form state
  const fnClear = () => fetchApiData(policydata?.data[0]?.id);

  // checking edit action
  const fnIsEditing = () => {
    if (title === CRUD_ACTION_TYPE.UPDATE) {
      return true;
    } else {
      return false;
    }
  };

  // set default values
  const fnSetValuesOnStart = () => {
    if (title === CRUD_ACTION_TYPE.UPDATE) {
      setValue(
        'branchId',
        edititem?.branchWisePolicyRules?.map((id) => {
          return { label: id?.branchName, value: id?.branchId };
        })
      );
      setValue('policyRuleId', edititem?.id);
    } else {
      fetchApiData(policydata?.data[0]?.id);
    }
  };

  // common form text
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  // side-effects --
  useEffect(() => {
    reset();
    fnSetValuesOnStart();
  }, [policydata, edititem]);

  return (
    <div className="row">
      <div className="card-body">
        <div className="form-validation">
          <form
            className="form-valide"
            action="#"
            method="post"
            onSubmit={handleSubmit(onSubmit)}>
            <div className="row p-5">
              <div className="col-xl-6 ">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-5 col-form-label"
                    htmlFor="val-policyRulesName">
                    Policy Rules Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>

                  <div className="col-lg-6">
                    <select
                      {...register(`policyRuleId`, {
                        required: true
                      })}
                      style={{ lineHeight: '100%' }}
                      className={'form-select px-3 p-1'}
                      name="policyRuleId"
                      onChange={(e) => {
                        const selectedName =
                          e.target.options[e.target.selectedIndex].text;
                        setCurrency(selectedName);
                        const selectedvalue = e.target.value;
                        handleEdit(selectedvalue);
                      }}>
                      {policydata?.data?.map((item, index) => (
                        <option value={item.id} key={index}>
                          {item?.name}
                        </option>
                      ))}
                    </select>
                    {errors.policyRuleId && (
                      <p className="text-danger m-0">
                        Please Select Policy Rules
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-3 col-form-label"
                    htmlFor="val-branchId">
                    Branch
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-9 p-1">
                    <Controller
                      className="form-control"
                      style={{
                        border: '1px solid #FFFFFF'
                      }}
                      name={`branchId`}
                      {...register(`branchId`, {
                        required: true
                      })}
                      control={control}
                      render={({ field }) => (
                        <Select
                          placeholder="Select Branch"
                          {...field}
                          closeMenuOnSelect={false}
                          isMulti
                          options={option}
                          className="fs-5"
                        />
                      )}
                    />

                    {errors?.branchId && (
                      <p className="text-danger m-0">Please Select Branch</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                <button
                  type="button"
                  className="btn btn-danger mt-2"
                  onClick={fnClear}>
                  {CLEAR}
                </button>
                <button type="submit" className="btn btn-primary mt-2">
                  {fnIsEditing() ? UPDATE : SUBMIT}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

