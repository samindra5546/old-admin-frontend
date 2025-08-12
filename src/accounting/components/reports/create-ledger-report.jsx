import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { API } from '../../api/endpoints';
import formatDate from '../../utils/formatDate';
import LedgerReportSchema from '../centralconfiguration/validation/ledger-report-validation-schema';
import AccDatePickerController from '../common/AccDatePickerController';
import CommonInputFields from '../common/CommonInputFields';
import SearchModal from '../common/SearchModal';
import { FORM_TEXTS } from './../../utils/formText';
import { isEmptyObject } from '../../utils/commonFunc';

const CreateLedgerReport = ({ fields, setFields, filtering }) => {
  const [showModal, setShowModal] = useState(false);
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const initialDate = '';
  // const initialDate = new Date(new Date().setHours(0, 0, 0, 0));

  const initialValues = {
    accTypeId: '',
    chartOfAccountId: '',
    accountName: '',
    accountNumber: '',
    // dateFilter: 'vd',
    glType: 'c',
    fromDate: initialDate,
    toDate: initialDate
  };

  const {
    handleSubmit,
    setValue,
    reset,
    watch,
    control,
    value,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(LedgerReportSchema),
    defaultValues: initialValues
  });

  const getItemFromParentGlTable = (obj) => {
    if (isEmptyObject(obj)) return;

    setValue('accountNumber', obj?.accountNo || '', { shouldDirty: true });
    setValue('accountName', obj?.accName || '', { shouldDirty: true });
    setValue('chartOfAccountId', obj?.id || '', { shouldDirty: true });
    setValue('accTypeId', obj?.accTypeId || '', { shouldDirty: true });
    clearErrors('accountNumber');
  };

  const getSelectedValueParentGlName = (obj) => {
    if (isEmptyObject(obj)) return;

    setValue('accountName', obj?.accName || '', { shouldDirty: true });
    setValue('accountNumber', obj?.accountNo || '', { shouldDirty: true });
    setValue('accTypeId', obj?.accTypeId || '', { shouldDirty: true });
    setValue('chartOfAccountId', obj?.id || '', { shouldDirty: true });
    clearErrors('accountName');
  };

  // track glType's value
  const GLType = watch('glType');

  // form submit action
  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    setFields(filterFields);
  };

  // form texts
  const { PREVIEW, CLEAR } = FORM_TEXTS;

  const accountNumber = watch('accountNumber');
  useEffect(() => {
    if (!accountNumber) {
      setValue('accountName', '', { shouldDirty: true });
      setValue('accTypeId', '', { shouldDirty: true });
      setValue('chartOfAccountId', '', { shouldDirty: true });
    }
  }, [accountNumber]);

  // side effects
  useEffect(() => {
    if (filtering) {
      setValue('accTypeId', filtering?.accTypeId || '', { shouldDirty: true });
      setValue('chartOfAccountId', filtering?.chartOfAccountId || '', {
        shouldDirty: true
      });
      // setValue('glType', 'c');
      setValue('accountName', filtering?.accountName || '', {
        shouldDirty: true
      });
      setValue('accountNumber', filtering?.accountNumber || '', {
        shouldDirty: true
      });
      // setValue('dateFilter', filtering?.dateFilter || '', { shouldDirty: true });
      setValue('fromDate', filtering?.fromDate || '', { shouldDirty: true });
      setValue('toDate', filtering?.toDate || '', { shouldDirty: true });
    } else {
      setValue('accountNumber', '', { shouldDirty: true });
      setValue('accountName', '', { shouldDirty: true });
      setValue('accTypeId', '', { shouldDirty: true });
      setValue('chartOfAccountId', '', { shouldDirty: true });
    }
  }, [GLType, filtering]);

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
    <div>
      <div className="card-body">
        <div className="form-validation ">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((item, index) => (
                <Col
                  key={item.id}
                  sm={
                    item?.name === 'GlDetails' || item?.name === 'DateRange'
                      ? 12
                      : 6
                  }>
                  <fieldset
                    className="border rounded"
                    style={{
                      marginBottom: '2%',
                      paddingLeft:
                        item?.name === 'GlDetails' || item?.name === 'DateRange'
                          ? '1%'
                          : '2%'
                    }}>
                    <legend className="float-none w-auto fs-4 fw-bold">
                      {item?.title}
                    </legend>

                    {item?.name === 'GlDetails' ? (
                      <div className="row">
                        {item?.options?.map((field) => (
                          <div key={field.name} className="col-md-6">
                            <div className="position-relative">
                              {field?.name === 'accountNumber' ? (
                                <>
                                  <CommonInputFields
                                    label={field?.label}
                                    errors={errors}
                                    type={field?.type}
                                    name={field?.name}
                                    control={control}
                                    getSelectedValue={
                                      getSelectedValueParentGlName
                                    }
                                    asyncOptionsUrl={
                                      GLType === 'p'
                                        ? `${API.ChartOfParentAccountGetByGLCodeAndTypeId}?isActive=true&glCode=`
                                        : `${API.GlCode}?glCode=`
                                    }
                                    dataLabel="accountNo"
                                    dataValue="accountNo"
                                    placeholder={field?.placeholder}
                                    onPasteAutoFill
                                    required={field?.required}
                                  />

                                  <Button
                                    className="position-absolute top-0 p-2"
                                    variant="outline-primary"
                                    style={{ right: 0 }}>
                                    <BiSearch
                                      size={25}
                                      onClick={() => {
                                        setShowModal(true);
                                      }}
                                    />
                                  </Button>
                                </>
                              ) : (
                                <CommonInputFields
                                  label={field?.label}
                                  disabled
                                  type={field?.type}
                                  name={field?.name}
                                  control={control}
                                  errors={errors}
                                  placeholder={'Select Account To Autofill'}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : item?.name === 'DateRange' ? (
                      <div className="row">
                        {item?.options?.map((field) => (
                          <div key={field.name} className="col-md-6">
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
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="val-validFrom">
                                {field?.label}
                                <span className="text-danger">&nbsp;*</span>
                              </label>
                              <div className="col-lg-8">
                                <AccDatePickerController
                                  control={control}
                                  name={field?.name}
                                  // onDateSelect={(data) =>
                                  //   setValue(field?.name, data)
                                  // }
                                  dateOnly
                                  canEdit
                                  // weekEnds={
                                  //   !transectiondate?.data?.weekendTransAllowed
                                  //     ? transectiondate?.data?.weekends
                                  //     : ''
                                  // }
                                  // min={fnMinValueDate(transectiondate?.data)}
                                  // max={fnMaxValueDate()}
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
                disabled={!isDirty}>
                {PREVIEW}
              </Button>
            </div>
          </form>

          <SearchModal
            show={showModal}
            onClose={handleCloseModal}
            size={'lg'}
            criteria={GLType}
            getItemFromParentGlTable={getItemFromParentGlTable}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateLedgerReport;

