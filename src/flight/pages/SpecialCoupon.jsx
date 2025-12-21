import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import PhoneNumberInputController from '../../common/components/FormComponents/PhoneNumberInputController';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import crmAPI from '../../crm/utilities/crmAPI';
import TableEmptyMessage from '../../shared/components/table/TableEmptyMessage';
import { isBeforeCurrentDateTime } from '../../utilities/dateFormatter';
import { greaterThanZeroRegExp } from '../../utilities/validationUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import SpecialCouponTable from '../components/Flight/SpecialCouponTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import { validAndActivationValidationSchemaInject } from '../helpers/commonValidationSchemas';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const SpecialCoupon = () => {
  const [show, setShow] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isClicked, setIsClicked] = useState(false);
  const [specialCouponId, setSpecialCouponId] = useState('');
  const [specialCouponUsers, setSpecialCouponUsers] = useState([]);
  const [data, setData] = useState([]);
  const [triggerUpdate, setTriggerUpdate] = useState(false);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all coupons data
  const {
    data: allCoupons,
    isLoading: allCouponsLoading,
    refetch
  } = useQuery(
    [
      `/api/SpecialCoupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: couponForUpdate } = {}, refetch: singleDataFetch } =
    useQuery([`/api/SpecialCoupon/Get/${specialCouponId}`], {
      enabled: !!specialCouponId,
      onSuccess: ({ data }) => setFormValues(data),
      onError: (response) => {
        setSpecialCouponId('');
        handleOnErrorValidationMessage(response);
      }
    });

  //schema
  const couponSchema = yup
    .object()
    .shape({
      code: yup
        .string()
        .trim()
        .required('Coupon code is required')
        .min(6, 'Coupon code can not be less than 6 characters')
        .max(10, 'Coupon code can not be more than 10 characters')
        .matches(/^[a-zA-Z0-9]*$/, 'Coupon code must be alphanumeric'),
      discountRate: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
        .test(
          'greaterThanZero',
          'Value must be greater than 0 and less than or equal to 10, with up to 2 decimal places',
          (value) => {
            return !!(
              parseFloat(value) > 0 &&
              parseFloat(value) <= 10 &&
              greaterThanZeroRegExp?.exec(value)
            );
          }
        ),
      maximumDiscountAmount: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
        .test(
          'greaterThanZero',
          'Value must be greater than 0, with up to 2 decimal places',
          (value) => {
            return !!(
              parseFloat(value) > 0 &&
              // parseFloat(value) <= 10000 &&
              greaterThanZeroRegExp?.exec(value)
            );
          }
        ),
      maximumUseLimit: yup
        .string()
        .trim()
        .required('Maximum use limit is required')
        .matches(/^(?!0)[1-9]\d{0,8}$/, 'Must be min 1 digit, max 9 digits')
    })
    .required();

  // ADD mutation
  const { mutate: couponAddMutate, isLoading: couponLoading } = useFlightCreate(
    {
      endpoint: '/api/SpecialCoupon/Add',
      onSuccess: () => {
        reset();
        refetch();
        setData([]);
      }
    }
  );

  // UPDATE mutation
  const { mutate: couponUpdateMutate, isLoading: couponUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/SpecialCoupon/Update',
      onSuccess: () => {
        refetch();
        reset();
        setSpecialCouponId('');
        setData([]);
      }
    });

  const couponUpdateSchema = validAndActivationValidationSchemaInject(
    couponSchema,
    couponForUpdate
  );

  // coupon submit form
  const { control, handleSubmit, setValue, setFocus, reset, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(couponUpdateSchema),
    defaultValues: {
      isAllowWithCoupon: true
    }
  });

  const handleClose = () => {
    couponReset();
    setShow(false);
    setSearchText('');
  };

  const {
    handleSubmit: handleCouponUsersSubmit,
    setValue: setCouponValue,
    control: couponControl,
    watch: couponWatch,
    reset: couponReset,
    register: couponRegister,
    formState: { errors }
  } = useForm();

  const onSubmit = (data) => {
    if (specialCouponId) {
      data['id'] = specialCouponId;
      couponUpdateMutate({ ...data, specialCouponDetails: specialCouponUsers });
    } else {
      couponAddMutate({ ...data, specialCouponDetails: specialCouponUsers });
    }
  };
  // coupon update handler
  const couponUpdateHandler = (id) => {
    setSpecialCouponId(id);
  };

  const setFormValues = (data) => {
    reset();
    setValue('code', data?.code);
    setValue('discountRate', `${data?.discountRate}`);
    setValue('maximumDiscountAmount', parseFloat(data?.maximumDiscountAmount));
    setValue('validFrom', data?.validFrom);
    setValue('validTo', data?.validTo);
    setValue('activationStart', data?.activationStart);
    setValue('activationEnd', data?.activationEnd);
    setValue('maximumUseLimit', data?.maximumUseLimit);
    setValue('isAllowWithCoupon', data?.isAllowWithCoupon);
    setFocus('code');

    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const setCouponFormValues = (data) => {
    setCouponValue('userId', data?.id);
    setCouponValue('fullName', data?.fullName);
    setCouponValue('phoneCountryCode', data?.phoneCountryCode);
    setCouponValue('phone', data?.phone);
    setCouponValue('email', data?.email);
    setCouponValue('userCode', data?.userCode);
  };

  const formInputs = [
    {
      name: 'code',
      label: 'Code',
      required: true
    },
    {
      name: 'validFrom',
      label: (
        <>
          Valid From <small className="fs-12"> (Flight Date)</small>
        </>
      ),
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(couponForUpdate?.validFrom),
        min: new Date()
      }
    },
    {
      name: 'discountRate',
      label: 'Discount Rate (%)',
      required: true
    },
    {
      name: 'validTo',
      label: (
        <>
          Valid To <small className="fs-12"> (Flight Date)</small>
        </>
      ),
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(couponForUpdate?.validTo),
        min: watch('validFrom') || new Date()
      }
    },
    {
      name: 'maximumDiscountAmount',
      label: 'Max Discount Amount',
      required: true
    },
    {
      name: 'activationStart',
      label: (
        <>
          Activation Start <small className="fs-12"> (Search Date)</small>
        </>
      ),
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(
          couponForUpdate?.activationStart ?? couponForUpdate?.validFrom
        ),
        min: new Date(),
        max: watch('validFrom')
      }
    },
    {
      name: 'maximumUseLimit',
      label: 'Maximum Use Limit',
      required: true
    },
    {
      name: 'activationEnd',
      label: (
        <>
          Activation End <small className="fs-12"> (Search Date)</small>
        </>
      ),
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(
          couponForUpdate?.activationEnd ?? couponForUpdate?.validTo
        ),
        min: watch('activationStart') || new Date(),
        max: watch('validTo')
      }
    },
    {
      name: 'isAllowWithCoupon',
      label: 'Offer Allow',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  const userCode = couponWatch('userCode');

  const { isFetching: userisFetching } = useQuery(
    ['b2cUserInfo', searchText, isClicked],
    () =>
      crmAPI.get(`/api/Support/GetB2CUserByPhoneOrEmail?item=${searchText}`),
    {
      enabled: !!searchText && isClicked,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setCouponFormValues(data?.data);
        setSearchText('');
        setIsClicked(false);
      },
      onError: (error) => {
        notifyError(error?.response?.data?.message);
        couponReset();
        setIsClicked(false);
      }
    }
  );

  const specialCouponDetailsUpdate =
    couponForUpdate?.specialCouponDetails || [];

  useEffect(() => {
    if (couponForUpdate?.id) {
      setData([]);
      setData((prev) => [...prev, ...specialCouponDetailsUpdate]);
    }
  }, [couponForUpdate?.id, triggerUpdate]);

  const onCouponUserSubmit = (userData, e) => {
    const submitter = e?.nativeEvent?.submitter;
    const isDuplicate = data.some((item) => item.userId === userData.userId);

    if (isDuplicate) {
      toast.error('This entry already exists.');
      return;
    }

    if (submitter?.name === 'add') {
      setData((prev) => [...prev, userData]);
      handleClose();
    } else {
      setData((prev) => [...prev, userData]);
      couponReset();
      setSearchText('');
    }
  };

  const handleDelete = (index) => {
    setData((prevData) => prevData.filter((_, i) => i !== index));
  };

  useEffect(() => {
    setSpecialCouponUsers(data);
  }, [data, couponForUpdate?.id]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Special Coupon" motherMenu="Promotion" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!couponForUpdate?.id}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {couponForUpdate?.id ? 'Update' : 'Create'} Special Coupon
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <div className="mb-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <h4 className="m-0">User Information</h4>
                        <button
                          className="btn btn-primary btn-md m-0"
                          type="button"
                          onClick={() => setShow(true)}>
                          Add User
                        </button>
                      </div>
                    </div>

                    <hr />
                    {/* <Table responsive className="form-table"> */}
                    <div className="table-responsive">
                      <table className="table table-borderless table-information">
                        <tr className="title">
                          <th>User Code</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Used Coupon</th>
                          <th>Remaining Coupon</th>
                          <th className="text-center">Action</th>
                        </tr>
                        <tbody>
                          {!data?.length && <TableEmptyMessage />}
                          {data?.map((item, index) => (
                            <tr key={index + 1} className="data">
                              <td>{item?.userCode}</td>
                              <td>{item?.fullName}</td>
                              <td>{item?.email}</td>
                              <td>{item?.phoneCountryCode + item?.phone}</td>
                              <td>{item?.couponUsageCount}</td>
                              <td>{item?.remainingCouponCount}</td>
                              <td className="text-center">
                                <button
                                  onClick={() => handleDelete(index)}
                                  className="btn btn-danger btn-sm h-50"
                                  title="Delete"
                                  type="button">
                                  <i className="fas fa-trash"></i>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* </Table> */}

                    <div className="col-xl-12">
                      <div className="form-group ps-2  gap-2">
                        <div className="ms-auto d-flex gap-1">
                          {!specialCouponId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponLoading}>
                              {couponLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponUpdateLoading}>
                              {couponUpdateLoading ? 'Updating...' : 'Update'}
                            </button>
                          )}

                          {specialCouponId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleDataFetch();
                                setTriggerUpdate((prev) => !prev);
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSpecialCouponId(null);
                              setData([]);
                            }}
                            className="btn btn-danger">
                            {specialCouponId ? 'Cancel' : 'Reset'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Special Coupons List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <SpecialCouponTable
                  data={allCoupons?.data}
                  dataLoading={allCouponsLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  couponUpdateHandler={couponUpdateHandler}
                  refetch={refetch}
                  reset={reset}
                  id={specialCouponId}
                  setId={setSpecialCouponId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>

      <Modal
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
        centered
        size="xl">
        <Modal.Header closeButton>
          <Modal.Title className="pe-5 me-5">B2C User Update</Modal.Title>
        </Modal.Header>

        <Modal.Body className="py-3">
          <div className="d-flex justify-content-end mb-3 form-validation">
            <div className="search-input me-2">
              <input
                type="text"
                className="form-control"
                id="val-search"
                name="val-search"
                value={searchText}
                placeholder="Enter Customer Email or Phone"
                onChange={(e) => setSearchText(e.target.value)}
              />
              {Boolean(searchText) && (
                <AiOutlineCloseCircle
                  className="search-close"
                  onClick={() => {
                    couponReset();
                    setSearchText('');
                  }}
                />
              )}
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              onClick={() => setIsClicked(true)}
              disabled={!searchText?.length}>
              {userisFetching ? 'Searching...' : 'Search'}
            </button>
          </div>

          <div className="form-validation">
            <form
              className="form-valide"
              onSubmit={handleCouponUsersSubmit(onCouponUserSubmit)}>
              <div className="row">
                <input
                  type="hidden"
                  className="form-control"
                  id="val-customerId"
                  name="val-customerId"
                  disabled
                  placeholder="Enter customer id"
                  {...couponRegister('userId')}
                />
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-customerId">
                      Customer ID
                    </label>
                    <div className="col-lg-12">
                      <input
                        type="text"
                        className="form-control"
                        id="val-customerId"
                        name="val-customerId"
                        disabled
                        placeholder="Enter customer id"
                        {...couponRegister('userCode')}
                      />
                    </div>
                  </div>
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-customerName">
                      Customer Name
                    </label>
                    <div className="col-lg-12">
                      <input
                        type="text"
                        className="form-control"
                        id="val-customerName"
                        name="val-customerName"
                        disabled
                        placeholder="Enter customer name"
                        {...couponRegister('fullName')}
                      />
                    </div>
                  </div>
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-customerEmail">
                      Customer Email{' '}
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <input
                        type="text"
                        className="form-control"
                        id="val-customerEmail"
                        name="val-customerEmail"
                        placeholder="Enter customer email"
                        disabled
                        {...couponRegister('email')}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.email?.message}
                        </p>
                      )}
                    </div>

                    {/* Customer ID  */}
                  </div>
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-customerPhone">
                      Customer Phone Number{' '}
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <PhoneNumberInputController
                        control={couponControl}
                        name={`phone`}
                        countryCodeKey={'phoneCountryCode'}
                        readOnly
                      />
                    </div>
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-primary me-2"
                name="add"
                disabled={!userCode}>
                Add
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                name="addAnother"
                disabled={!userCode}>
                Add Another
              </button>
            </form>
          </div>
        </Modal.Body>
      </Modal>
    </Fragment>
  );
};

export default SpecialCoupon;
