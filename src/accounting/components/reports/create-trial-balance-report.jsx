import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useUserContext } from '../../../context/UserProvider';
// import { dateFormatter } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import formatDate from '../../utils/formatDate';
import { FORM_TEXTS } from '../../utils/formText';
import TrialBalanceReportSchema from '../centralconfiguration/validation/trialBalanceValidationSchema';
import AccDatePickerController from '../common/AccDatePickerController';
import CommonInputFields from '../common/CommonInputFields';
import { isEmptyObject } from '../../utils/commonFunc';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const CreateTrialBalanceReport = ({ fields, setFields, filtering = {} }) => {
  const { userData } = useUserContext();

  const [isDisable, setIsDisable] = useState(false);

  const { data: branchData } = useGET(API.Branchdropdownyear);

  const initialDate = '';
  // const initialDate = new Date(new Date().setHours(0, 0, 0, 0));

  const {
    // register,
    handleSubmit,
    setValue,
    // setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors, isDirty, dirtyFields }
  } = useForm({
    resolver: yupResolver(TrialBalanceReportSchema),
    defaultValues: {
      accType: '',
      branchId: branchData?.data?.[0]?.id || 2,
      branchName: branchData?.data?.[0]?.name || userData?.branchName || '',
      // dateFilter: 'vd',
      reportType: 'summary',
      isIgnoreZero: true,
      isIgnoreClosingYear: false,
      fromDate: initialDate,
      toDate: initialDate
    }
  });

  useEffect(() => {
    !isEmptyObject(filtering) &&
      Object.entries(filtering).forEach(([key, value]) => {
        setValue(key, value);
      });
  }, [filtering]);

  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    setFields(filterFields);
  };

  // custom drop-down-label maker
  const fnCustomLabel = (label) => {
    const fLabel = `${label.name} - ${label.code}`;
    return fLabel;
  };

  // const fromDate = watch('fromDate');
  // const toDate = watch('toDate');

  // const handleDateChange = useCallback(() => {
  //   if (new Date(fromDate) > new Date(toDate)) {
  //     setValue('toDate', fromDate, { shouldDirty: true });
  //     clearErrors('toDate');
  //   }
  // }, [fromDate, toDate, setValue, clearErrors]);

  // useEffect(() => {
  //   handleDateChange();
  // }, [fromDate, handleDateChange]);

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields.map((item, index) => (
              <Col
                key={index}
                sm={
                  item?.name === 'BranchSelection' || item?.name === 'DateRange'
                    ? 12
                    : 6
                }>
                <fieldset
                  key={item?.index}
                  className="border border-2  rounded"
                  style={{
                    marginBottom: '2%',
                    paddingLeft: item?.name === 'BranchSelection' ? '1%' : '2%'
                  }}>
                  <legend className="float-none w-auto fs-4 fw-bold">
                    {item?.title}
                  </legend>

                  {item?.name === 'BranchSelection' ? (
                    // Render content for 'BranchSelection'
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index} className="col-md-6">
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                            {...(field?.type === 'dropdown'
                              ? { fnCustomLabel }
                              : {})}
                          />
                        </div>
                      ))}
                    </div>
                  ) : item?.name === 'DateRange' ? (
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index} className="col-md-6">
                          {/* <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                            minDate={
                              field.name === 'toDate'
                                ? new Date(watch('fromDate'))
                                : ''
                            }
                          /> */}
                          <div className="form-group row mb-3">
                            <label
                              className="col-lg-4 col-form-label fs-5"
                              htmlFor="val-validFrom">
                              {field?.label}
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-8">
                              <AccDatePickerController
                                control={control}
                                name={field?.name}
                                dateOnly
                                canEdit
                                // min={
                                //   field.name === 'toDate'
                                //     ? new Date(fromDate)
                                //     : ''
                                // }
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : item?.name === 'Others' ? (
                    <div className="row">
                      <div className="d-flex gap-4">
                        {item?.options?.map((field, index) => (
                          <div key={index}>
                            <CommonInputFields
                              errors={errors}
                              type={field?.type}
                              name={field?.name}
                              control={control}
                              {...field}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div key={index}>
                      <CommonInputFields
                        errors={errors}
                        control={control}
                        type={item?.type}
                        name={item.name}
                        {...item}
                      />
                    </div>
                  )}
                </fieldset>
              </Col>
            ))}
          </Row>

          {errors?.['']?.message && (
            <p className="text-danger m-0 ps-2 text-center">
              {errors?.['']?.message}
            </p>
          )}

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <button
              type="reset"
              className="btn btn-danger mt-2"
              onClick={() => reset()}
              disabled={!isDirty}>
              {CLEAR}
            </button>

            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              disabled={isDisable}
              // disabled={isDisable || !fromDate || !toDate}
            >
              {GEN_REP}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTrialBalanceReport;

