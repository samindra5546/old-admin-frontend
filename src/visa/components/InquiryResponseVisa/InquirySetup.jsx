import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { Controller } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import Select from 'react-select';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import CustomDatePicker from '../../../shared/hook-form-components/CustomDatePicker';
import CustomInput from '../../../shared/hook-form-components/CustomInput';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { dateFormatter } from '../../../utilities/dateFormatter';
import InquiryHistoryListComponent from './InquiryHistoryListComponent';

const InquirySetup = () => {
  const typeaheadRef = useRef(null);
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState(null);
  const [urlPath, setUrlPath] = useState('');
  const [inquiryNumber, setInquiryNumber] = useState('');
  const [isClosed, setIsClosed] = useState(false);
  const [latestResponseRow, setLatestResponseRow] = useState('');
  const inputFormRef = useRef(null);
  const [selectedInquiryHistory, setSelectedInquiryHistory] = useState({});

  //getting the state value from general inquiry list
  const location = useLocation();

  useEffect(() => {
    const stateData = location?.state;
    if (stateData) {
      setSelectedInquiryId(stateData?.selectedData);
      setSelectedInquiryNumber(stateData?.selectedinquiryNumber);
      setValue('visaServiceInquiryId', stateData?.selectedData);
      setUrlPath(stateData?.path);
    }
  }, []);

  //STYLE
  const customReactSelectStyles = {
    control: (defaultStyles) => ({
      ...defaultStyles,
      padding: '0 !important',
      fontSize: '1rem',
      fontWeight: '400',
      lineHeight: '1.5',
      color: '#212529',
      backgroundColor: '#fff',
      border: '1px solid #9568ff !important',
      borderRadius: '0.625rem'
    })
  };

  //pagination
  const { page, size } = useUrlPagination();

  //location create schema
  const inquiryResponseSchema = yup
    .object({
      responseText: yup
        .string()
        .trim()
        .max(1000, 'Response text cannot be greater than 1000 character')
        .required('Response Text is required.'),
      nextReminderDate: yup.date().when('inquiryStatus', {
        is: 2 || '2',
        then: () =>
          yup
            .date()
            .min(new Date(), 'Next Reminder Date has to be upcoming days')
            .required('Date is required for Reminder status')
            .typeError('Put a valid next reminder date'),
        otherwise: () => yup.date().notRequired()
      })
    })
    .required();

  const initialValues = {
    responseText: '',
    nextReminderDate: ''
  };

  // Location submit form
  const {
    register,
    getValues,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    control,
    watch,
    formState: { errors }
  } = useHookForm({
    schema: inquiryResponseSchema,
    defaultValues: initialValues
  });

  // get all Inquiry ID's list
  const {
    isLoading: allInquiryIdListLoading,
    refetch: allInquiryIdListRefetch,
    data: allInquiryIdList
  } = useGetQuery(
    [`inquiry_list + ${inquiryNumber}`],
    `/visaInquiryResponse/inquiryNumber/list?inquiryNumber=${inquiryNumber}`
  );

  const inquiryOptionList = allInquiryIdList?.map((item) => ({
    label: item?.displayName,
    value: item?.id
  }));

  const handleInputChange = (inputValue) => {
    setInquiryNumber(inputValue);
    setValue('responseText', '');
    setValue('nextReminderDate', null);
  };

  // single inquiry Response By Id
  const {
    isLoading: inquiryResponseLoading,
    refetch: inquiryResponseRefetch,
    data: inquiryResponseByIdData
  } = useGetQuery(
    ['inquiryResponseById', selectedInquiryId],
    `/visaInquiryResponse/visaInquiry?id=${selectedInquiryId}`,

    {
      enabled: !!selectedInquiryId,
      onSuccess: (data) => {
        setValue('responseDate', data?.responseDate);
        data?.inquiryStatus != 5
          ? setValue('inquiryStatus', 2)
          : setValue('inquiryStatus', 5);
      }
    }
  );

  // visainquiryResponseHistoryListById
  const {
    isLoading: inquiryHistoryListLoading,
    refetch: responseHistoryRefetch,
    data: inquiryHistoryListById
  } = useGetQuery(
    ['inquiryHistoryListById', selectedInquiryId, page, size],
    `/visaInquiryResponse/inquiryId?inquiryId=${selectedInquiryId}`,
    {
      enabled: !!selectedInquiryId
    }
  );

  //submit response
  const { mutate: inquiryResponseAdd, isLoading: inquiryResponseAddLoading } =
    usePostMutation('/visaInquiryResponse', {
      onSuccess: () => {
        responseHistoryRefetch();
        setValue('responseText', '');
        setValue('nextReminderDate', null);
        if (watch('inquiryStatus') == 5) {
          setIsClosed(true);
        } else {
          setIsClosed(false);
        }
      }
    });

  // updtae 1sr row history data
  const { mutate: responseUpdate, isLoading: responseUpdateLoading } =
    usePutMutation(`/visaInquiryResponse/${latestResponseRow}`, {
      onSuccess: () => {
        responseHistoryRefetch();
        setValue('responseText', '');
        setValue('nextReminderDate', null);
        setLatestResponseRow('');
        if (watch('inquiryStatus') == 5) {
          setIsClosed(true);
        } else {
          setIsClosed(false);
        }
      }
    });

  const onSubmit = (data) => {
    if (data.inquiryStatus == 5) {
      data.nextReminderDate = null;
    } else {
      const formattedNextReminderDate = moment
        .utc(data?.nextReminderDate || new Date())
        .local()
        .format('YYYY-MM-DDTHH:mm:ss.SSS');
      data.nextReminderDate = formattedNextReminderDate;
    }

    const formattedResponseDate = moment
      .utc(new Date())
      .local()
      .format('YYYY-MM-DDTHH:mm:ss.SSS');
    data.responseDate = formattedResponseDate;
    const newObject = {
      ...data,
      visaServiceInquiryId: selectedInquiryId
    };
    {
      !latestResponseRow
        ? inquiryResponseAdd(newObject)
        : responseUpdate(newObject);
    }
  };

  return (
    <>
      <PageTitle
        activeMenu={'Visa Inquiry Request Response'}
        motherMenu="Visa Service"
        pageContent="Inquiry Setup"
      />

      <Fragment>
        <div ref={inputFormRef} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <AppCardHeader title="Visa Inquiry Request Response">
                  {urlPath && (
                    <CreateOrBackToList
                      path={
                        urlPath === 'visa-inquiry-list'
                          ? '/visa-inquiry-list'
                          : '/inquiry-response-visa'
                      }
                      type="list"
                    />
                  )}
                </AppCardHeader>

                <div className="card-body">
                  <div className="form-validation">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="inquiry_list"
                            className="col-lg-3 col-form-label">
                            Request Id
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-4">
                            <Select
                              placeholder={
                                selectedInquiryNumber
                                  ? selectedInquiryNumber
                                  : 'Select an Inquiry ID'
                              }
                              ref={typeaheadRef}
                              {...register('request_list')}
                              options={
                                inquiryOptionList ? inquiryOptionList : []
                              }
                              onChange={(e) => {
                                setSelectedInquiryId(e.value);
                                setValue('visaServiceInquiryId', e.value);
                                setIsClosed(false);
                                setLatestResponseRow('');
                              }}
                              onInputChange={handleInputChange}
                              styles={customReactSelectStyles}
                            />

                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.inquiry_list?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <>
                        {selectedInquiryId && (
                          <>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="dateOfInquiry">
                                      Request Date
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {inquiryResponseByIdData &&
                                          dateFormatter(
                                            inquiryResponseByIdData?.dateOfInquiry
                                          )}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              <div className="form-group mb-1 row">
                                <label
                                  htmlFor="requirement"
                                  className="col-lg-3 col-form-label">
                                  Customer Name
                                </label>
                                <div className="col-lg-8 pt-1">
                                  <p
                                    type="text"
                                    {...register('name')}
                                    defaultValue={''}>
                                    {inquiryResponseByIdData?.contactName}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="email">
                                      Customer Email
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description"
                                        {...register('email')}>
                                        {inquiryResponseByIdData?.email}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              {/* <div className="row"> */}
                              <div className="col-lg-12">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-3 col-form-label"
                                    htmlFor="phoneNumber">
                                    Customer Phone No
                                  </label>
                                  <div className="col-lg-8 pt-1">
                                    <p
                                      type="text"
                                      placeholder="Enter description"
                                      {...register('inquiryNumber')}>
                                      {inquiryResponseByIdData?.phoneNumber}
                                    </p>
                                  </div>
                                  {/* </div> */}
                                </div>
                              </div>
                            </div>

                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="destinationCountry">
                                      Destination Country
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {
                                          inquiryResponseByIdData?.destinationCountry
                                        }
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="visaType">
                                      Visa Type
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {inquiryResponseByIdData?.visaType}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="departureDate">
                                      Preffered Journey Date
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {inquiryResponseByIdData &&
                                          dateFormatter(
                                            inquiryResponseByIdData?.departureDate
                                          )}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="noOfTravellers">
                                      Number of Travelers
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {
                                          inquiryResponseByIdData?.noOfTravellers
                                        }
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="inquiryMessage">
                                      Message from Customers
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {
                                          inquiryResponseByIdData?.inquiryMessage
                                        }
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="responseDate">
                                      Response Date
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {inquiryResponseByIdData &&
                                          dateFormatter(
                                            inquiryResponseByIdData?.responseDate
                                          )}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="col-lg-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-3 row">
                                    <CustomInput
                                      isRequired
                                      label="Response Text"
                                      control={control}
                                      name="responseText"
                                      separator="start"
                                      position="3/4"
                                      placeholder="Write Your Response"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            {watch('inquiryStatus') !== 5 && (
                              <div className="col-xl-12">
                                <div className="row">
                                  <div className="col-lg-12">
                                    <div className="form-group mb-3 row">
                                      <CustomDatePicker
                                        separator="start"
                                        position="3/4"
                                        autoComplete="off"
                                        isRequired
                                        label="Next Reminder Date"
                                        id="nextReminderDate"
                                        name={'nextReminderDate'}
                                        control={control}
                                        min={moment(new Date())
                                          .add(1, 'days')
                                          .toDate()}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {!isClosed && (
                              <div className="col-xl-12">
                                <div className="row">
                                  <div className="col-lg-12">
                                    <div className="form-group mb-3 row d-flex align-items-center">
                                      <label
                                        className="col-lg-3 col-form-label"
                                        htmlFor="inquiryStatus">
                                        Status
                                      </label>
                                      <div className="col-lg-8">
                                        <Controller
                                          name="inquiryStatus"
                                          control={control}
                                          render={({
                                            field: { value, onChange }
                                          }) => (
                                            <div>
                                              <div className="form-check form-check-inline cursor-pointer">
                                                <input
                                                  className="form-check-input me-0"
                                                  type="radio"
                                                  checked={value === 2}
                                                  onChange={() => {
                                                    onChange(2);
                                                  }}
                                                  id="inlineRadio1"
                                                />
                                                <label
                                                  className="form-check-label"
                                                  htmlFor="inlineRadio1">
                                                  Reminder
                                                </label>
                                              </div>
                                              <div className="form-check form-check-inline cursor-pointer">
                                                <input
                                                  className="form-check-input me-0"
                                                  type="radio"
                                                  checked={value === 5}
                                                  onChange={() => {
                                                    onChange(5);
                                                  }}
                                                  id="inlineRadio2"
                                                />
                                                <label
                                                  className="form-check-label"
                                                  htmlFor="inlineRadio2">
                                                  Close Inquiry
                                                </label>
                                              </div>
                                            </div>
                                          )}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {!isClosed && (
                              <div className="d-flex justify-content-end align-items-center">
                                <div>
                                  {!latestResponseRow ? (
                                    <button
                                      type="submit"
                                      style={{
                                        backgroundColor: '#362465',
                                        color: 'white',
                                        marginRight: '5px'
                                      }}
                                      className="btn">
                                      Save
                                    </button>
                                  ) : (
                                    <button
                                      type="submit"
                                      style={{
                                        backgroundColor: '#362465',
                                        color: 'white',
                                        marginRight: '5px'
                                      }}
                                      className="btn">
                                      Update Response
                                    </button>
                                  )}
                                </div>
                                <div className="border-primary">
                                  <button
                                    type="button"
                                    style={{
                                      backgroundColor: '#FFFFFF',
                                      color: '#362465',
                                      border: '1px solid #777777',
                                      fontWeight: 'bold'
                                    }}
                                    onClick={() => {
                                      latestResponseRow
                                        ? reset({
                                            responseText:
                                              selectedInquiryHistory?.responseText,
                                            nextReminderDate:
                                              selectedInquiryHistory?.nextReminderDate,
                                            inquiryStatus:
                                              selectedInquiryHistory?.inquiryStatus
                                          })
                                        : reset({
                                            responseText: '',
                                            nextReminderDate: null,
                                            inquiryStatus: 2,
                                            latestResponseRow:
                                              setLatestResponseRow('')
                                          });
                                    }}
                                    className="btn">
                                    RESET
                                  </button>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Fragment>

      <Fragment>
        <div className="">
          <InquiryHistoryListComponent
            setLatestResponseRow={setLatestResponseRow}
            setValue={setValue}
            dataLoading={inquiryHistoryListLoading}
            data={inquiryHistoryListById}
            setSelectedInquiryHistory={setSelectedInquiryHistory}
          />
        </div>
      </Fragment>
    </>
  );
};

export default InquirySetup;
