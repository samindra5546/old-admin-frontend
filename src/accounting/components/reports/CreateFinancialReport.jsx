import React, { useEffect } from 'react';
// import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
// import { useUserContext } from '../../../context/UserProvider';
// import { dateFormatter } from '../../../utilities/dateFormatter';
import formatDate from '../../utils/formatDate';
import { FORM_TEXTS } from '../../utils/formText';
// import FinancialReportValidationSchema from '../centralconfiguration/validation/financialReportValidationSchema';
import CommonInputFields from '../common/CommonInputFields';
// import useGET from '../../hooks/use-get.hook';
// import { API } from '../../api/endpoints';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import AccDatePickerController from '../common/AccDatePickerController';

const { CLEAR, GEN_REP } = FORM_TEXTS;

const CreateFinancialReport = ({
  BSfields = [],
  ISfields = [],
  currentForm = '',
  setCurrentForm,
  setFields,
  filtering
}) => {
  const {
    handleSubmit: handleSubmitBS,
    setValue: setValueBS,
    reset: resetBS,
    control: controlBS,
    formState: { errors: errorsBS, isDirty: isDirtyBS }
  } = useForm({
    defaultValues: {
      branchId: 2,
      accType: '',
      currentToDate: '',
      // dateFilter: 'vd',
      isIgnoreClosingYear: false,
      isIgnoreZero: true,
      previousToDate: '',
      reportType: 'BS'
    }
  });

  const {
    handleSubmit: handleSubmitIS,
    setValue: setValueIS,
    reset: resetIS,
    control: controlIS,
    formState: { errors: errorsIS, isDirty: isDirtyIS }
  } = useForm({
    defaultValues: {
      branchId: 2,
      currentToDate: '',
      currentFromDate: '',
      // dateFilter: 'vd',
      isIgnoreClosingYear: false,
      isIgnoreZero: true,
      previousToDate: '',
      previousFromDate: '',
      reportType: 'IS'
    }
  });

  const prepareParams = (data) => {
    if (data?.reportType === 'IS') {
      return {
        branchId: data?.branchId,
        accType: data?.accType,
        // dateFilter: data?.dateFilter,
        currentToDate: formatDate(data?.currentToDate) ?? '',
        currentFromDate: formatDate(data?.currentFromDate) ?? '',
        previousToDate: formatDate(data?.previousToDate) ?? '',
        previousFromDate: formatDate(data?.previousFromDate) ?? '',
        reportType: data?.reportType,
        isIgnoreClosingYear: data?.isIgnoreClosingYear,
        isIgnoreZero: data?.isIgnoreZero
      };
    } else {
      return {
        branchId: data?.branchId,
        accType: data?.accType,
        // dateFilter: data?.dateFilter,
        currentToDate: formatDate(data?.currentToDate) ?? '',
        reportType: data?.reportType,
        isIgnoreClosingYear: data?.isIgnoreClosingYear,
        isIgnoreZero: data?.isIgnoreZero,
        previousToDate: formatDate(data?.previousToDate) ?? ''
      };
    }
  };

  const _handleSubmit = (data) => {
    // console.log(data);
    const preparedData = prepareParams(data);

    if (preparedData?.reportType === 'BS' && !preparedData?.currentToDate) {
      notifyError('Current year as on date is required');
      return;
    }

    if (
      preparedData?.reportType === 'BS' &&
      new Date(preparedData?.previousToDate) >=
        new Date(preparedData?.currentToDate)
    ) {
      notifyError('Comparative Year as on date must be less than current year');
      return;
    }

    if (
      preparedData?.reportType === 'IS' &&
      new Date(preparedData?.currentFromDate) >
        new Date(preparedData?.currentToDate)
    ) {
      notifyError('Current Year "From Date" is greater than "To Date"');
      return;
    }

    if (
      preparedData?.reportType === 'IS' &&
      new Date(preparedData?.previousFromDate) >
        new Date(preparedData?.previousToDate)
    ) {
      notifyError('Comparative Year "From Date" is greater than "To Date"');
      return;
    }

    if (
      (preparedData?.reportType === 'IS' &&
        new Date(preparedData?.previousFromDate) >=
          new Date(preparedData?.currentFromDate)) ||
      new Date(preparedData?.previousToDate) >=
        new Date(preparedData?.currentFromDate)
    ) {
      notifyError(
        '"Comparative Year Dates" must be less than Current Year "From Date"'
      );
      return;
    }

    if (
      preparedData?.reportType === 'IS' &&
      (!preparedData?.currentToDate || !preparedData?.currentFromDate)
    ) {
      notifyError('Current year dates are required');
      return;
    }
    setFields(preparedData);
  };

  const setISinitialValue = () => {
    // setValueIS('dateFilter', 'vd', { shouldDirty: true });
    setValueIS('reportType', 'IS', { shouldDirty: true });
    setValueIS('isIgnoreZero', true, { shouldDirty: true });
    setValueIS('isIgnoreClosingYear', false, { shouldDirty: true });
    setValueIS('branchId', 2, { shouldDirty: true });
  };

  const setBSinitialValue = () => {
    // setValueBS('dateFilter', 'vd', { shouldDirty: true });
    setValueBS('reportType', 'BS', { shouldDirty: true });
    setValueBS('isIgnoreZero', true, { shouldDirty: true });
    setValueBS('isIgnoreClosingYear', false, { shouldDirty: true });
    setValueBS('branchId', 2, { shouldDirty: true });
  };

  useEffect(() => {
    switch (filtering?.reportType) {
      case 'IS':
        setValueIS('branchId', filtering?.branchId || 2, {
          shouldDirty: true
        });
        setValueIS('accType', filtering?.accType || '', { shouldDirty: true });
        // setValueIS('dateFilter', filtering?.dateFilter || '', {
        //   shouldDirty: true
        // });
        setValueIS('currentToDate', filtering?.currentToDate || '', {
          shouldDirty: true
        });
        setValueIS('currentFromDate', filtering?.currentFromDate || '', {
          shouldDirty: true
        });
        setValueIS('previousToDate', filtering?.previousToDate || '', {
          shouldDirty: true
        });
        setValueIS('previousFromDate', filtering?.previousFromDate || '', {
          shouldDirty: true
        });
        setValueIS('reportType', filtering?.reportType || '', {
          shouldDirty: true
        });
        setValueIS(
          'isIgnoreClosingYear',
          filtering?.isIgnoreClosingYear || '',
          { shouldDirty: true }
        );
        setValueIS('isIgnoreZero', filtering?.isIgnoreZero || '', {
          shouldDirty: true
        });

        break;
      case 'BS':
        setValueBS('branchId', filtering?.branchId || 2, {
          shouldDirty: true
        });
        setValueBS('accType', filtering?.accType || '', { shouldDirty: true });
        // setValueBS('dateFilter', 'vd', { shouldDirty: true });
        setValueBS('currentToDate', filtering?.currentToDate || '', {
          shouldDirty: true
        });
        setValueBS('reportType', 'BS', { shouldDirty: true });
        setValueBS('isIgnoreClosingYear', false, { shouldDirty: true });
        setValueBS('isIgnoreZero', filtering?.isIgnoreZero || '', {
          shouldDirty: true
        });
        setValueBS('previousToDate', filtering?.previousToDate || '', {
          shouldDirty: true
        });

        break;

      default:
        setBSinitialValue();
        break;
    }
  }, [filtering]);

  const handleFormChange = (form) => {
    setCurrentForm(form);
    resetBS();
    resetIS();
    form === 'IS' ? setISinitialValue() : setBSinitialValue();
  };

  return (
    <div className="card-body">
      <Tabs
        defaultActiveKey={currentForm || 'BS'}
        id="financial-statement"
        className="mb-3"
        style={{ fontWeight: 'bold', fontSize: '15px' }}
        onSelect={(form) => handleFormChange(form)}>
        <Tab eventKey="BS" title="Balance Sheet">
          <form onSubmit={handleSubmitBS(_handleSubmit)}>
            <Row>
              {BSfields.map((item, index) => (
                <Col key={index} lg={item?.name === 'dateRange' ? 12 : 6}>
                  <fieldset
                    key={item?.index}
                    className="border border-2 rounded"
                    style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                    <legend className="float-none w-auto fs-4 fw-bold">
                      {item?.title}
                    </legend>

                    <>
                      {item?.name === 'dateRange' && (
                        <div className="row">
                          {item?.options?.map((field, index) => (
                            <div key={index} className="col-6">
                              <div className="form-group row mb-3">
                                <label
                                  className="col-lg-4 col-form-label fs-5"
                                  htmlFor="val-validFrom">
                                  {field?.label}
                                  {field?.name === 'currentToDate' && (
                                    <span className="text-danger">&nbsp;*</span>
                                  )}
                                </label>
                                <div className="col-lg-8">
                                  <AccDatePickerController
                                    control={controlBS}
                                    name={field?.name}
                                    dateOnly
                                    canEdit
                                    onDateSelect={(e) =>
                                      setValueBS(field?.name, e || '', {
                                        shouldDirty: true
                                      })
                                    }
                                  />{' '}
                                  {/* {errors?.[field?.name]?.message} */}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {item?.name === 'Others' && (
                        <div className="row">
                          {item?.options?.map(
                            (field, index) =>
                              field?.name === 'isIgnoreZero' && (
                                <div key={index} className="col-md-6">
                                  <CommonInputFields
                                    errors={errorsBS}
                                    type={field?.type}
                                    name={field?.name}
                                    control={controlBS}
                                    {...field}
                                  />
                                </div>
                              )
                          )}
                        </div>
                      )}
                    </>
                  </fieldset>
                </Col>
              ))}
            </Row>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={() => {
                  resetBS();
                  setBSinitialValue();
                }}
                disabled={!isDirtyBS}>
                {CLEAR}
              </button>

              <Button
                type="submit"
                variant="primary"
                className="mt-2"
                disabled={!isDirtyBS}>
                {GEN_REP}
              </Button>
            </div>
          </form>
        </Tab>

        <Tab eventKey="IS" title="Income Statement">
          <div className="form-validation ">
            <form onSubmit={handleSubmitIS(_handleSubmit)}>
              <Row>
                {ISfields.map((item, index) => (
                  <Col key={index} lg={item?.name === 'Others' ? 12 : 6}>
                    <fieldset
                      key={item?.index}
                      className="border border-2 rounded"
                      style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {item?.title}
                      </legend>

                      {item?.name === 'dateRange' ? (
                        <div className="row">
                          {item?.options?.map((field, index) => (
                            <div key={index}>
                              <div className="form-group row mb-3">
                                <label
                                  className="col-lg-4 col-form-label fs-5"
                                  htmlFor="val-validFrom">
                                  {field?.label}
                                  {(field?.name === 'currentToDate' ||
                                    field?.name === 'currentFromDate') && (
                                    <span className="text-danger">&nbsp;*</span>
                                  )}
                                </label>
                                <div className="col-lg-8">
                                  <AccDatePickerController
                                    control={controlIS}
                                    name={field?.name}
                                    dateOnly
                                    canEdit
                                    onDateSelect={(e) =>
                                      setValueIS(field?.name, e || '', {
                                        shouldDirty: true
                                      })
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : item?.name === 'Others' ? (
                        <div className="row">
                          {item?.options?.map((field, index) => (
                            <div key={index} className="col-md-6">
                              <CommonInputFields
                                errors={errorsIS}
                                type={field?.type}
                                name={field?.name}
                                control={controlIS}
                                {...field}
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div key={index}>
                          <CommonInputFields
                            errors={errorsIS}
                            control={controlIS}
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
                <button
                  type="reset"
                  className="btn btn-danger mt-2"
                  onClick={() => {
                    resetIS();
                    setISinitialValue();
                  }}
                  disabled={!isDirtyIS}>
                  {CLEAR}
                </button>

                <Button
                  type="submit"
                  variant="primary"
                  className="mt-2"
                  disabled={!isDirtyIS}>
                  {GEN_REP}
                </Button>
              </div>
            </form>
          </div>
        </Tab>
      </Tabs>
    </div>
  );
};

export default CreateFinancialReport;

