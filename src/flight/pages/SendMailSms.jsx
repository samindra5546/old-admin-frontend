import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import CreatableSelect from 'react-select/creatable';
import * as yup from 'yup';
import AppMarkDownEditor from '../components/Common/FormComponents/AppMarkDownEditor';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import useFlightCreate from '../hooks/useFlightCreate';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

const SendMailSms = () => {
  const { id } = useParams();
  const [type, setType] = useState('');
  const [searchQueryFilters, setSearchQueryFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setSearchQueryFilter(localStorage.getItem('__ly_egasu__'));
  }, []);

  // validation schema
  const validationSchema = yup
    .object()
    .shape({
      to: yup
        .array()
        .min(
          1,
          `Select at least one ${type === 'sms' ? 'number' : type === 'mail' ? 'email' : 'number or email'}`
        ),
      cc:
        type === 'mail'
          ? yup
              .array()
              .nullable()
              .transform((val) => (val === '' ? [] : val))
          : yup.mixed().notRequired(),

      subject:
        type === 'mail'
          ? yup.string().trim().required('Subject is required')
          : yup.string().notRequired(),
      body: yup
        .string()
        .trim()
        .required('Body is required')
        .test('empty-body', 'Body is required', (value) => {
          if (!value) return false;
          // Remove HTML tags and check if there's actual text content
          const textContent = value.replace(/<[^>]*>/g, '').trim();
          return textContent.length > 0;
        })
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, reset, clearErrors, watch } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(validationSchema)
    });

  const { data: { data: userData = [] } = {}, isLoading: userDataLoading } =
    useQuery(
      [
        id
          ? `/api/Loyalty/GetLoyaltyUserInfo?UserId=${id}`
          : `/api/Loyalty/GetLoyaltyUsagesUserInfo?${searchQueryFilters}`,
        Boolean(id),
        searchQueryFilters
      ],
      {
        enabled: id ? Boolean(id) : Boolean(searchQueryFilters),
        onError: (error) => handleOnErrorValidationMessage(error)
      }
    );

  useEffect(() => {
    if (userData?.length === 0) {
      return;
    } else if (type === 'sms') {
      const phones = userData
        ?.filter((d) => d?.phone && d?.phone?.trim() !== '')
        .map((d) => ({ label: d?.phone, value: d?.phone }));

      if (phones?.length) {
        setValue('to', phones);
      } else {
        setValue('to', []);
        notifyError('No phone numbers found for the selected users');
      }
    } else if (type === 'mail') {
      const emails = userData
        ?.filter((d) => d?.email && d?.email?.trim() !== '')
        .map((d) => ({ label: d?.email, value: d?.email }));

      if (emails?.length) {
        setValue('to', emails);
      } else {
        setValue('to', []);
        notifyError('No emails found for the selected users');
      }
    } else {
      setValue('to', []);
    }
  }, [type, userData, setValue]);

  const { mutate: smsMutate, isLoading: smsMutateLoading } = useFlightCreate({
    endpoint: '/api/Loyalty/SendSMS',
    onSuccess: () => {
      localStorage.removeItem('__ly_egasu__');
      navigate('/loyalty-usage-report');
    }
  });

  const { mutate: mailMutate, isLoading: mailMutateLoading } = useFlightCreate({
    endpoint: '/api/Loyalty/LoyaltyEmailSend',
    onSuccess: () => {
      localStorage.removeItem('__ly_egasu__');
      navigate('/loyalty-usage-report');
    }
  });

  const formSubmitHandler = (data) => {
    let payload = {};

    if (type === 'sms') {
      payload = {
        to: userData
          ?.filter((u) => u?.phone && u?.phone.trim() !== '')
          ?.filter((u) =>
            data?.to?.some(
              (d) => d?.value === u?.phone || d?.value === u?.email
            )
          )
          ?.map((u) => ({
            phoneNumber: u.phone,
            userId: u.userId.toString()
          })),
        body: data?.body
      };
    }

    if (type === 'mail') {
      payload = {
        to: userData
          ?.filter((u) => u?.email && u?.email.trim() !== '')
          ?.filter((u) =>
            data?.to?.some(
              (d) => d?.value === u?.email || d?.value === u?.phone
            )
          )
          ?.map((u) => ({
            email: u.email,
            userId: u.userId.toString()
          })),
        cc: data?.cc?.map((d) => d?.value) || [],
        subject: data?.subject,
        body: data?.body
      };
    }

    if (type === 'sms') {
      smsMutate(payload);
    }
    if (type === 'mail') {
      mailMutate(payload);
    }
  };

  return (
    <div>
      <PageTitle
        activeMenu="Loyalty Usage Report"
        motherMenu="Action Center"
        subMenus={['Send Mail or SMS']}
        isBack
      />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Send Mail or SMS</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-xl-12">
              <div className="form-group row">
                <label
                  className="col-lg-2 col-form-label"
                  htmlFor="val-invoiceType">
                  Channel:
                </label>
                <div className="col-lg-4">
                  <select
                    className="form-select"
                    id="val-invoiceType"
                    name="val-invoiceType"
                    value={type} // controlled by state
                    onChange={(e) => {
                      clearErrors();
                      if (e.target.value === 'sms') {
                        setType('sms');
                        setValue('body', '');
                        setValue('subject', '');
                        setValue('cc', '');
                      } else if (e.target.value === 'mail') {
                        setType('mail');
                        setValue('subject', '');
                        setValue('cc', '');
                        setValue('body', '');
                      } else {
                        setType('');
                      }
                    }}>
                    <option value="" hidden>
                      -- Select One Channel Type --
                    </option>
                    <option value="sms">SMS</option>
                    <option value="mail">Mail</option>
                  </select>
                </div>
                <div className="col-lg-4">
                  <button
                    className="btn btn-danger me-2"
                    onClick={() => setType('')}>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {userData?.length === 0 && !!type && (
        <div className="alert alert-warning text-center fs-5 py-4">
          No data found
        </div>
      )}
      {!!type && userData?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              Send{' '}
              {type === 'sms'
                ? 'SMS'
                : type === 'mail'
                  ? 'Mail'
                  : 'SMS or Mail'}
            </h4>
          </div>
          <div className="card-body">
            <form
              className="form-valide"
              onSubmit={handleSubmit(formSubmitHandler)}>
              <div className="form-validation m-4">
                {/* input form section */}
                <div className="row">
                  <div className="col-xl-12">
                    {/* To  input */}
                    <Controller
                      control={control}
                      name="to"
                      defaultValue={[]}
                      render={({ field, fieldState: { error } }) => {
                        return (
                          <>
                            <style>{`
                              .select__value-container {
                                max-height: 100% !important;
                                height: auto !important;
                                flex-wrap: wrap !important;
                                overflow: visible !important;
                                gap: 4px;
                              }
                              
                              .select__control {
                                min-height: auto !important;
                                overflow: visible !important;
                              }
                              
                              .select__multi-value {
                                flex-shrink: 0;
                              }
                            `}</style>

                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-2 col-form-label"
                                htmlFor="val-receiverId">
                                To<span className="text-danger">&nbsp;*</span>
                              </label>
                              <div className="col-lg-10">
                                <CreatableSelect
                                  isDisabled
                                  isMulti
                                  inputId="val-countryId"
                                  classNamePrefix="select"
                                  placeholder={`Select ${type === 'sms' ? 'phone numbers' : type === 'mail' ? 'emails' : 'phone numbers or emails'}`}
                                  noOptionsMessage={() => 'Type to create new'}
                                  {...field}
                                />

                                {!!error && (
                                  <p className="text-danger m-0">
                                    {error?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </>
                        );
                      }}
                    />

                    {/* CC  input */}
                    {type === 'mail' && (
                      <Controller
                        control={control}
                        name="cc"
                        defaultValue={[]}
                        render={({ field }) => {
                          return (
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-2 col-form-label"
                                htmlFor="val-receiverId">
                                CC
                              </label>
                              <div className="col-lg-10">
                                <CreatableSelect
                                  isMulti
                                  inputId="val-countryId"
                                  classNamePrefix="select"
                                  placeholder="Select emails to send mail"
                                  {...field}
                                />
                              </div>
                            </div>
                          );
                        }}
                      />
                    )}
                    {/* email subject input */}
                    {type === 'mail' && (
                      <Controller
                        control={control}
                        name="subject"
                        defaultValue=""
                        render={({ field, fieldState: { error } }) => {
                          return (
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-2 col-form-label"
                                htmlFor="val-name">
                                Subject
                                <span className="text-danger">&nbsp;*</span>
                              </label>
                              <div className="col-lg-10">
                                <input
                                  type="text"
                                  className="form-control"
                                  id="val-subject"
                                  placeholder="Enter email subject"
                                  maxLength={200}
                                  {...field}
                                />

                                {!!error && (
                                  <p className="text-danger m-0">
                                    {error?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        }}
                      />
                    )}

                    {/* Body input */}

                    {type === 'sms' && (
                      <Controller
                        control={control}
                        name="body"
                        defaultValue=""
                        render={({ field, fieldState: { error } }) => {
                          return (
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-2 col-form-label"
                                htmlFor="val-body">
                                Body
                                <span className="text-danger">&nbsp;*</span>
                              </label>
                              <div className="col-lg-10">
                                <textarea
                                  type="text"
                                  className="form-control mb-1"
                                  id="val-body"
                                  placeholder="Enter body"
                                  rows={5}
                                  {...field}
                                />
                                <span>
                                  {watch('body')?.length}
                                  {watch('body')?.length <= 145 ? (
                                    '/1'
                                  ) : (
                                    <>
                                      /2
                                      <span className="text-warning">
                                        &nbsp;&nbsp;&nbsp;Exceeded 145
                                        character.
                                      </span>
                                    </>
                                  )}
                                </span>
                                {!!error && (
                                  <p className="text-danger m-0">
                                    {error?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        }}
                      />
                    )}

                    {type === 'mail' && (
                      <Controller
                        control={control}
                        name="body"
                        defaultValue=""
                        render={({
                          field: { value, onChange },
                          fieldState: { error }
                        }) => {
                          return (
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-2 col-form-label"
                                htmlFor="val-body">
                                Body
                                <span className="text-danger">&nbsp;*</span>
                              </label>
                              <div className="col-lg-10">
                                <AppMarkDownEditor
                                  value={value}
                                  onChange={onChange}
                                />

                                {!!error && (
                                  <p className="text-danger m-0">
                                    {error?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        }}
                      />
                    )}
                    {/* action buttons */}
                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-10 ms-auto d-flex gap-1">
                        <button
                          className="btn btn-primary"
                          type="submit"
                          disabled={
                            userDataLoading |
                            smsMutateLoading |
                            mailMutateLoading
                          }>
                          {!userDataLoading |
                          !smsMutateLoading |
                          !mailMutateLoading
                            ? 'Send '
                            : 'Sending '}
                          {type === 'sms'
                            ? 'SMS'
                            : type === 'mail'
                              ? 'Mail'
                              : ''}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            reset({
                              to:
                                type === 'sms'
                                  ? userData
                                      ?.filter(
                                        (d) =>
                                          d?.phone && d?.phone?.trim() !== ''
                                      )
                                      .map((d) => ({
                                        label: d?.phone,
                                        value: d?.phone
                                      }))
                                  : type === 'mail'
                                    ? userData
                                        ?.filter(
                                          (d) =>
                                            d?.email && d?.email?.trim() !== ''
                                        )
                                        .map((d) => ({
                                          label: d?.email,
                                          value: d?.email
                                        }))
                                    : [],
                              cc: [],
                              subject: '',
                              body: ''
                            });
                          }}
                          className="btn btn-danger">
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendMailSms;
