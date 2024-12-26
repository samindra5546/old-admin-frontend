// External Import
import React from 'react';
import { useForm } from 'react-hook-form';
import { BsChevronDown } from 'react-icons/bs';
// import { yupResolver } from "@hookform/resolvers/yup";

// Internal Import
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';

const schema = yup.object().shape({
  date: yup.number().required('Fiscal Year is required'),
  day: yup.array().min(1).of(yup.string().required())
});

export const CreateorUpdateWeekend = ({
  closebtn,
  data,
  Rfetech,
  edititem,
  title,
  handleEdit
}) => {
  const dayList = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
  // All Function
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      day: [],
      date: data?.data?.[0]?.id || ''
    },
    values: {
      day: (edititem && edititem?.map((day) => day?.weekEndDay)) || [],
      date: edititem
        ? edititem?.[0]?.financialYearId
        : (data?.data?.[0]?.id || '')
    }
  });

  // weekend create mutation
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    Rfetech();
    closebtn();
  };

  //post weekend
  const apiEndpoint = API.AddWeekend;
  const { mutate } = usePost(apiEndpoint, onSuccess);

  //update weekend
  const weekendapiEndpoint = API.getupdateWeekend;
  const { mutate: wekkendUpdate, isLoading: Isloading } = usePut(
    weekendapiEndpoint,
    onSuccess
  );

  // reset data
  const fnClear = () => {
    if (title === CRUD_ACTION_TYPE.UPDATE) {
      setValue(
        'day',
        edititem?.map((day) => day?.weekEndDay),
        { shouldDirty: true }
      );
      setValue('date', edititem?.[0]?.financialYearId, { shouldDirty: true });
    } else {
      reset();
    }
  };

  // check updating financial year id
  const fnIsEditing = () => {
    if (title === CRUD_ACTION_TYPE.UPDATE) {
      return true;
    } else {
      return false;
    }
  };

  const onSubmit = (data) => {
    const payload = data?.day?.map((item) => ({
      financialYearId: data?.date,
      weekEndDay: item,
      branchCode: ''
    }));

    if (title !== CRUD_ACTION_TYPE.UPDATE || edititem.length < 1) {
      mutate(payload);
    } else {
      wekkendUpdate(payload);
    }
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row p-0 m-0">
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="fiscalyear">
                  Fiscal Year
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-8 row " style={{ display: 'flex' }}>
                  <div style={{ position: 'relative' }}>
                    <BsChevronDown
                      style={{
                        position: 'absolute',
                        right: '25px',
                        top: '50%',
                        transform: 'translateY(-50%)'
                      }}
                    />
                    <select
                      {...register('date', {
                        onChange: (e) => {
                          const selectedName = e.target.value;
                          if (title === CRUD_ACTION_TYPE.UPDATE) {
                            handleEdit(selectedName);
                          }
                        }
                      })}
                      className="form-control pt-0"
                      name="date"
                      style={{
                        cursor: fnIsEditing() ? 'not-allowed' : 'default'
                      }}
                      disabled={fnIsEditing()}
                    >
                      {data?.data?.map((item, index) => (
                        <option value={item?.id} key={index}>
                          {item?.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {errors.date && (
                  <p className="text-danger m-0">Please Select FiscalYear</p>
                )}
              </div>
            </div>
          </div>
          <fieldset
            className="border rounded"
            style={{ marginBottom: '2%', paddingLeft: '2%' }}>
            <legend className="float-none w-auto fs-4 fw-bold">
              {'Weekend Info'}
            </legend>
            <div className="row pb-2">
              <div className="col-lg-2 ">
                <label className="col-form-label" htmlFor="weekend">
                  Select Day
                  <span className="text-danger">&nbsp;*</span>
                </label>
              </div>

              <div className="d-inline-flex gap-4 col-lg-10 mt-2">
                {dayList.map((item, i) => (
                  <div className="border-0 " key={i}>
                    <input
                      key={i}
                      type="checkbox"
                      {...register('day')}
                      value={item}
                    />
                    <label style={{ paddingLeft: '2px' }}>{item}</label>
                  </div>
                ))}
              </div>
              {errors.day && (
                <span className="text-danger m-0">Please Select Day</span>
              )}
            </div>
          </fieldset>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <button
              type="reset"
              className="btn btn-danger mt-2"
              onClick={fnClear}
              disabled={!isDirty}>
              Clear
            </button>

            <button
              type="submit"
              className="btn btn-primary mt-2"
              disabled={!isDirty}>
              {title === CRUD_ACTION_TYPE.UPDATE && edititem?.length > 0
                ? 'Update'
                : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
