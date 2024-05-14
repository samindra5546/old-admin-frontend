import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import LedgerReportSchema from '../centralconfiguration/validation/ledgerreport-validation-schema';
import CommonInputFields from '../common/CommonInputFields';
import SearchModal from '../common/SearchModal';
import { FORM_TEXTS } from './../../utils/formText';

const CreateLedgerReport = ({ fields }) => {
  const [showModal, setShowModal] = useState(false);
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;
    setValue('accountNumber', obj?.accountNo);
    setValue('accountName', obj?.accName);
  };
  const {
    handleSubmit,
    setValue,
    reset,
    watch,
    control,
    value,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(LedgerReportSchema),
    defaultValues: {
      dateFilter: 'vd',
      glType: 'c',
      fromDate: new Date(),
      toDate: new Date()
    }
  });
  const getSelectedValueParentGlName = (obj) => {
    if (!obj) return;
    setValue('accountName', obj?.accName);
  };
  // track glType's value
  const GLType = watch('glType');

  // form submit action
  const _handleSubmit = (data) => {
    const searchParams = new URLSearchParams({
      ...data,
      fromDate: dateFormatter(data?.fromDate),
      toDate: dateFormatter(data?.toDate)
    });

    window.open(`/ledger-report/preview?${searchParams.toString()}`, '_blank');
  };

  // form texts
  const { PREVIEW, CLEAR } = FORM_TEXTS;

  // side effects
  useEffect(() => {
    setValue('accountNumber', '');
    setValue('accountName', '');
  }, [GLType]);

  useEffect(() => {
    if (watch('fromDate')) {
      setValue('toDate', [watch('fromDate')]);
    }
  }, [watch('fromDate')]);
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
              <Button type="submit" variant="primary" className="mt-2">
                {PREVIEW}
              </Button>

              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={() => {
                  reset({
                    accountNumber: ''
                  });
                }}>
                {CLEAR}
              </button>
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

