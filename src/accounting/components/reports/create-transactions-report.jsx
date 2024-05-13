import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
// import { useUserContext } from '../../../context/UserProvider';
import { dateFormatter } from '../../../utilities/dateFormatter';
import TransactionReportSchema from '../centralconfiguration/validation/transactionreport-validation-schema';
import CommonInputFields from '../common/CommonInputFields';
import SearchModal from '../common/SearchModal';
const CreateTransactionReport = ({ fields }) => {
  const [showModal, setShowModal] = useState(false);

  // const { userData } = useUserContext();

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
    resolver: yupResolver(TransactionReportSchema),
    defaultValues: {
      postingStatus: 'both',
      postingType: '',
      dateFilter: 'vd',
      userId: "",
      fromDate: new Date(),
      toDate: new Date()
    }
  });

  const _handleSubmit = (data) => {
    delete data?.transNo;
    delete data?.accountNo;
    delete data?.subsidiaryGLName;

    const searchParams = new URLSearchParams({
      ...data,
      fromDate: dateFormatter(data?.fromDate),
      toDate: dateFormatter(data?.toDate)
    });
    window.open(
      `/transaction-report/preview?${searchParams.toString()}`,
      '_blank'
    );
  };

  // get autocomplete value
  const getSelectedValueParentGlName = (obj) => {
    if (!obj) return;

    setValue('accountNo', obj?.accountNo);
    setValue('subsidiaryGLName', obj?.accName);
    setValue('accountId', obj?.id);
  };

  const getSelectedTransNo = (obj) => {
    if (!obj) return;
    setValue('transactionId', obj?.id);
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  // get autocomplete value from search-modal
  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;

    setValue('accountNo', obj?.accountNo);
    setValue('subsidiaryGLName', obj?.accName);
    setValue('accountId', obj?.id);
  };

  return (
    <div>
      <div className="card-body">
        <div className="form-validation ">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((item, index) => (
                <Col key={index} sm={item?.name === 'TXNBase' ? 12 : 6}>
                  <fieldset
                    key={item?.index}
                    className="border rounded"
                    style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                    <legend className="float-none w-auto fs-6 fw-bold">
                      {item?.title}
                    </legend>

                    {item?.name === 'TXNBase' ? (
                      <div className="row">
                        {item?.options?.map((field) => (
                          <div key={index} className="col-sm-6">
                            <div className="position-relative">
                              <CommonInputFields
                                label={field?.label}
                                errors={errors}
                                type={field?.type}
                                name={field?.name}
                                control={control}
                                {...field}
                                {...(field?.name === 'accountNo'
                                  ? {
                                      onUseMemo: false,
                                      getSelectedValue:
                                        getSelectedValueParentGlName
                                    }
                                  : field?.name === 'transNo' && {
                                      getSelectedValue: getSelectedTransNo
                                    })}
                              />
                              {field?.name === 'accountNo' && (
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
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : item?.name === 'DateRange' ? (
                      <div className="row">
                        {/* <div className="d-flex justify-content-center gap-5 items-center mb-1">
                          {item?.radiogroup && (
                            <>
                              <CommonInputFields
                                errors={errors}
                                type={item?.radiogroup?.type}
                                name={item?.radiogroup?.name}
                                control={control}
                                {...item?.radiogroup}
                              />
                            </>
                          )}
                        </div> */}

                        {item?.options?.map((field) => (
                          <div key={index} className="col-md-6">
                            <CommonInputFields
                              label={field?.label}
                              errors={errors}
                              type={field?.type}
                              name={field?.name}
                              control={control}
                              {...field}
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

            <div className="d-flex align-items-center justify-content-center pt-1 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                Preview
              </Button>

              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={() => {
                  reset({
                    accountNo: '',
                    transNo: ''
                  });
                }}>
                Clear
              </button>
            </div>
          </form>
          <SearchModal
            show={showModal}
            onClose={handleCloseModal}
            size={'lg'}
            criteria={'c'}
            getItemFromParentGlTable={getItemFromParentGlTable}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateTransactionReport;
