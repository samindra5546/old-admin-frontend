import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useUserContext } from '../../../context/UserProvider';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { FORM_TEXTS } from '../../utils/formText';
import TrailBalanceReportSchema from '../centralconfiguration/validation/trailbalancevalidationschema';
import CommonInputFields from '../common/CommonInputFields';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';

const { PREVIEW, CLEAR } = FORM_TEXTS;

const CreateTrailbalanceReport = ({ fields }) => {
  const { userData } = useUserContext();

  const [isDisable, setIsDisable] = useState(false);

  const { data: branchData } = useGET(API.Branchdropdownyear);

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
    resolver: yupResolver(TrailBalanceReportSchema),
    defaultValues: {
      dateFilter: 'vd',
      accType: '',
      reportType: 'summary',
      isIgnoreZero: true,
      isIgnorClosingYear: false,
      branchId: userData?.branchId || '',
      branchName: userData?.branchName || '',
      fromDate: new Date(),
      toDate: new Date()
    }
  });

  const _handleSubmit = (data) => {
    const searchParams = new URLSearchParams({
      ...data,
      fromDate: dateFormatter(data?.fromDate),
      toDate: dateFormatter(data?.toDate)
    });
    window.open(
      `/trail-balance-report/preview?${searchParams.toString()}`,
      '_blank'
    );
  };

  const getSelectedValue = (obj) => {
    setValue('branchName', obj?.name ?? '');
    setValue('branchId', obj?.id ?? '');

    if (obj?.name) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  };

  // custom drop-down-label maker
  const fnCustomLabel = (label) => {
    const fLabel = `${label.name} - ${label.code}`;
    return fLabel;
  };

  // side-effects
  useEffect(() => {
    if (branchData) {
      const defaultBranch = branchData?.data?.[0];
      getSelectedValue(defaultBranch);
    }
  }, [branchData]);

  useEffect(() => {
    if (watch('fromDate')) {
      setValue('toDate', [watch('fromDate')]);
    }
  }, [watch('fromDate')]);

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields.map((item, index) => (
              <Col
                key={index}
                sm={
                  item?.name === 'BranchSelection' || item?.name === 'dateRange'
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
                            fnCustomLabel={fnCustomLabel}
                            {...field}
                            getSelectedValue={getSelectedValue}
                          />
                        </div>
                      ))}
                    </div>
                  ) : item?.name === 'DateRange' ? (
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
                            minDate={
                              field.name === 'toDate'
                                ? new Date(watch('fromDate'))
                                : ''
                            }
                          />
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

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              disabled={isDisable}>
              {PREVIEW}
            </Button>

            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                reset();

                if (userData?.branchId) {
                  setIsDisable(false);
                } else {
                  setIsDisable(true);
                }
              }}>
              {CLEAR}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTrailbalanceReport;

