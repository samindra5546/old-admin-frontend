import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import SMSTemplateTable from '../components/AdminPanel/SMSTemplateTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const SMSTemplate = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [smsTemplateUpdate, setSMSTemplateUpdate] = useState('');
  const [smsId, setSmsId] = useState('');

  //getting sms template data
  const {
    refetch,
    isLoading: smsTemplateDataLoading,
    data: { data: smsTemplateData = {} } = {}
  } = useQuery(
    [
      `/api/SMSTemplate/GetAll?Message=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/SMSTemplate/Get/${smsId}`],
    {
      enabled: !!smsId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        smsUpdateHandler(data);
      },
      onError: (response) => {
        setSmsId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //getting notification Area data
  const { data: { data: notificationAreaData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForNotificationArea'
  ]);
  //getting notification receiver data
  const { data: { data: notificationReceiverAreaData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForNotificationReceiver'
  ]);

  // const notificationAreaIds = notificationAreaData.map((item) => `${item.id}`);
  // const notificationReceiverAreaIds = notificationReceiverAreaData.map(
  //   (item) => `${item.id}`
  // );
  // validation schema
  const validationSchema = yup
    .object()
    .shape({
      notificationAreaId: yup
        .string()
        .min(1, 'Notification area is required')
        .required('Notification area is required'),
      notificationReceiverId: yup
        .string()
        .min(1, 'Receiver is required')
        .required('Receiver area is required'),
      message: yup
        .string()
        .trim()
        .required('Messge is required')
        .max(500, 'Message should be less than 500 characters')
    })
    .required();

  // Module submit form
  const {
    control,
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    getValues,
    formState: { errors },
    watch
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(validationSchema)
  });
  //getting notification option data
  const { data: { data: notificationOptionData = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForNotificationData/${watch(
        'notificationAreaId'
      )}`,
      watch('notificationAreaId')
    ],
    {
      enabled: !!watch('notificationAreaId')
    }
  );
  // Add Mutation
  const { mutate: addSMSTemplateMutation, isLoading: addSMSTemplateLoading } =
    useAdminPanelCreate({
      endpoint: '/api/SMSTemplate/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const {
    mutate: updateSMSlTemplateMutation,
    isLoading: updateSMSlTemplateLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/SMSTemplate/Update',
    onSuccess: () => {
      setSMSTemplateUpdate(null);
      setSmsId('');
      refetch();
      reset();
    }
  });

  const formSubmitHandler = (data) => {
    if (!smsId) {
      addSMSTemplateMutation(data);
    } else {
      updateSMSlTemplateMutation({
        ...smsTemplateUpdate,
        ...data
      });
    }
  };

  const setFormData = (data) => {
    setValue('notificationAreaId', data?.notificationAreaId);
    setValue('notificationReceiverId', `${data?.notificationReceiverId}`);
    setValue('message', data?.message);
    setFocus('notificationAreaId');
  };

  const smsUpdateHandler = (data) => {
    clearErrors();
    setSMSTemplateUpdate(data);
    setFormData(data);
    setFocus('notificationAreaId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };
  const handleCopy = async (text) => {
    try {
      const textToCopy = text;
      let messageVal = getValues('message');
      let modiString = messageVal + textToCopy;
      setValue('message', modiString);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  return (
    <Fragment>
      <PageTitle activeMenu="SMS Template" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {smsId ? 'Update' : 'Create'} SMS Template
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(formSubmitHandler)}>
                  <div className="row">
                    <div className="col-xl-12">
                      {/* notification area input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-notificationAreaId">
                          Notification Area{' '}
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <ReactSelectInputController
                            control={control}
                            name={'notificationAreaId'}
                            options={notificationAreaData ?? []}
                          />
                        </div>
                      </div>
                      {/* Receiver  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-receiverId">
                          Receiver <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-receiverId"
                            name="notificationReceiverId"
                            {...register('notificationReceiverId')}>
                            <option value={''} hidden>
                              Please select one
                            </option>
                            {notificationReceiverAreaData?.map(
                              ({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.notificationReceiverId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* message input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-message">
                          Message <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <div className="pb-3">
                            {' '}
                            Format:
                            {notificationOptionData?.length > 0 ? (
                              notificationOptionData?.map(
                                ({ name = '', id = '' }) => (
                                  <button
                                    key={id}
                                    className="text-primary m-1 inline-block bg-transparent"
                                    onClick={() => handleCopy(name)}
                                    type="button">
                                    {name},
                                  </button>
                                )
                              )
                            ) : (
                              <span className="text-primary px-2">
                                No format available!!
                              </span>
                            )}
                          </div>
                          <textarea
                            className="form-txtarea form-control  no-resize"
                            id="val-message"
                            name="message"
                            rows="5"
                            placeholder="Write your message here..."
                            {...register('message')}></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.message?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!smsId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addSMSTemplateLoading}>
                              {addSMSTemplateLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateSMSlTemplateLoading}>
                              {updateSMSlTemplateLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {smsId && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                singleDataRefetch();
                              }}>
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSMSTemplateUpdate({});
                              setSmsId('');
                            }}
                            className="btn btn-danger">
                            {smsId ? 'Cancel' : 'Reset'}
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">SMS Template List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SMSTemplateTable
                data={smsTemplateData}
                dataLoading={smsTemplateDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                setId={setSmsId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SMSTemplate;
