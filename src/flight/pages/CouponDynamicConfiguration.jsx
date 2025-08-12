import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { greaterThanZeroRegExp } from '../../utilities/validationUtils';
import MultiRbdController from '../components/Common/DynamicSelection/MultiRbdController';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CouponBlackoutDateTable from '../components/Flight/Coupon/CouponBlackoutDateTable';
import CouponDynamicConfigurationTable from '../components/Flight/Coupon/CouponDynamicConfigurationTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const CouponDynamicConfiguration = () => {
  // coupon id setup
  const [dynamicConfigId, setDynamicConfigId] = useState(null);
  const [isDomestic, setIsDomestic] = useState(null);

  // page and size for pagination
  const { id } = useParams();
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  //getting all coupons data
  const {
    refetch,
    isLoading: allCouponsLoading,
    data: { data: allCouponsData = {} } = {}
  } = useQuery(
    [
      `/api/Coupon/CouponDynamicConfigurationGetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}&CouponId=${id}`
    ],
    {
      enabled: !!id,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //.........getting single dynamic configuration data.........//
  const { data: { data: singleDynamicConfigData = {} } = {} } = useQuery(
    [`/api/Coupon/CouponDynamicConfigurationGet/${dynamicConfigId}`],
    {
      enabled: !!dynamicConfigId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setDynamicConfigId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //.........getting single coupon data.........//
  useQuery([`/api/Coupon/Get/${id}`], {
    enabled: !!id,
    cacheTime: 0,
    onSuccess: ({ data }) => {
      if (data?.flightType === 1) {
        setIsDomestic(true);
      } else {
        setIsDomestic(false);
      }
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliersWithCode'
  ]);

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlinesWithCode'
  ]);

  const { data: { data: tripTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  const { data: { data: cabinClasses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const { data: { data: airports = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForAirportsWithCode?${isDomestic ? 'IsDomestic=true' : ''}`
  ]);

  const { data: { data: discountTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForDiscountTypes'
  ]);

  const blackoutDateSchema = yup
    .object()
    .shape({
      blackOutFrom: yup
        .date()
        .nullable()
        .transform((value, originalValue) => {
          return originalValue === '' ? null : value;
        })
        .typeError('From must be a valid datetime'),
      blackOutTo: yup
        .date()
        .nullable()
        .transform((value, originalValue) => {
          return originalValue === '' ? null : value;
        })
        .typeError('To must be a valid datetime')
    })
    .test(
      'from-to-validation-required',
      'Both From and To dates are required.',
      (value) => {
        const { blackOutFrom, blackOutTo } = value || {};
        if (blackOutFrom && !blackOutTo) return false;
        if (!blackOutFrom && blackOutTo) return false;
        return true;
      }
    )
    .test(
      'blackOutFrom-blackOutTo-validation',
      'From date should be less than To date',
      (value) => {
        const { blackOutFrom, blackOutTo } = value || {};
        if (
          blackOutFrom &&
          blackOutTo &&
          new Date(blackOutFrom) > new Date(blackOutTo)
        )
          return false;
        return true;
      }
    );

  const couponSchema = yup.object().shape({
    supplierCode: yup.string().trim().required('Supplier is required'),
    airlineCode: yup.string().trim().required('Airlines is required'),
    departureAirportCode: yup
      .string()
      .trim()
      .required('Departure Airport is required'),
    arrivalAirportCode: yup
      .string()
      .trim()
      .required('Arrival Airport is required')
      .test({
        name: 'diff-airport',
        message: 'Must be different form Origin Airport',
        test: (value, context) => {
          return `${value}` !== `${context.parent.departureAirportCode}`;
        }
      }),
    discountType: yup.string().trim().required('Discount Type is required'),
    discountValue: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .test('isValue', 'Please select discount type', (_, context) => {
        return !!context.parent.discountType;
      })
      .when('discoun-type', (_, schema, context) => {
        if (context.parent.discountType === 'P') {
          return schema
            .required('The field cannot be left blank.')
            .test(
              'greaterThanZero',
              'Discount Rate must be greater than 0 and less than or equal to 50',
              (value) => {
                return !!(parseFloat(value) > 0 && parseFloat(value) <= 50);
              }
            );
        } else {
          return schema
            .required('The field cannot be left blank.')
            .test(
              'greaterThanZeroLessThan100000',
              'Dicount Value must be greater than 0 and less than or equal to 100000, with up to 2 decimal places',
              (value) => {
                return !!(
                  parseFloat(value) > 0 &&
                  parseFloat(value) <= 100000 &&
                  greaterThanZeroRegExp?.exec(value)
                );
              }
            );
        }
      }),
    couponDynamicConfigurationBlackOuts: yup.array().of(blackoutDateSchema)
  });

  const defaultValues = {
    supplierCode: null,
    airlineCode: null,
    tripTypeId: null,
    cabinClassId: null,
    departureAirportCode: null,
    arrivalAirportCode: null,
    rbds: null,
    discountType: null,
    discountValue: null,
    couponDynamicConfigurationBlackOuts: [{}]
  };

  // coupon submit form
  const {
    handleSubmit,
    setFocus,
    control,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(couponSchema),
    defaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    const payload = {
      couponId: parseInt(id),
      ...data,
      couponDynamicConfigurationBlackOuts: data
        ?.couponDynamicConfigurationBlackOuts[0]?.blackOutFrom
        ? data?.couponDynamicConfigurationBlackOuts
        : []
    };
    if (!dynamicConfigId) {
      couponCreateMutate(payload);
    } else {
      payload['id'] = dynamicConfigId;
      updateCouponMutation(payload);
    }
  };

  // Add Mutation
  const { mutate: couponCreateMutate, isLoading: couponCreateLoading } =
    useFlightCreate({
      endpoint: '/api/Coupon/CouponDynamicConfigurationAdd',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
      }
    });

  // Update Mutation
  const { mutate: updateCouponMutation, isLoading: updateCouponLoading } =
    useFlightUpdate({
      endpoint: '/api/Coupon/CouponDynamicConfigurationUpdate',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
        setDynamicConfigId(null);
      }
    });

  const formInputs = [
    {
      name: 'supplierCode',
      label: 'Supplier',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: suppliers,
        valueKey: 'code'
      }
    },
    {
      name: 'airlineCode',
      label: 'Airlines',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airlines,
        valueKey: 'code'
      }
    },
    {
      name: 'departureAirportCode',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'arrivalAirportCode',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'tripTypeId',
      label: 'Trip Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: tripTypes?.filter((t) => t.id !== 3),
        isClearable: true
      }
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses,
        isClearable: true
      }
    },
    {
      name: 'discountType',
      label: 'Discount Type',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: discountTypes
      }
    },
    {
      name: 'discountValue',
      label: `Discount ${watch('discountType') === 'P' ? 'Rate' : 'Value'}`,
      required: true,
      inputProps: {
        type: 'number',
        placeholder: `Enter discount ${watch('discountType') === 'P' ? 'rate' : 'value'}`
      }
    },
    {
      name: 'rbds',
      label: 'RBD',
      controller: MultiRbdController,
      inputProps: {
        listFieldName: 'rbds',
        isClearable: true
      }
    }
  ];

  const setFormValues = (data) => {
    reset(defaultValues);
    const payload = {
      supplierCode: data?.supplierCode,
      airlineCode: data?.airlineCode,
      tripTypeId: data?.tripTypeId,
      cabinClassId: data?.cabinClassId,
      departureAirportCode: data?.departureAirportCode,
      arrivalAirportCode: data?.arrivalAirportCode,
      rbds: data?.rbds,
      discountType: data?.discountType,
      discountValue: data?.discountValue,
      couponDynamicConfigurationBlackOuts: data
        ?.couponDynamicConfigurationBlackOuts[0]?.blackOutFrom
        ? data?.couponDynamicConfigurationBlackOuts
        : [{ blackOutFrom: '', blackOutTo: '' }]
    };

    reset(payload);

    setFocus('supplierCode');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  const handleFormReset = () => {
    setDynamicConfigId(null);
    reset(defaultValues);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Coupon"
        motherMenu="Promotion"
        subMenus={['Dynamic Configuration']}
        isBack
      />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.CouponDynamicConfigurationAdd}
          updateComponentCode={
            FlightComponentCode?.CouponDynamicConfigurationUpdate
          }
          isUpdating={!!dynamicConfigId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {dynamicConfigId ? 'Update' : 'Create'} Coupon Dynamic
                  Configuration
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

                    <div className="row">
                      <div>
                        <h4 className="card-title mt-3">Blackout Date</h4>
                        <hr />
                      </div>
                      <div>
                        <CouponBlackoutDateTable
                          control={control}
                          watch={watch}
                          errors={errors}
                          setValue={setValue}
                        />
                        {!!errors?.couponBlackOutDates?.root && (
                          <p className="text-danger mb-4 mx-2">
                            {errors?.couponBlackOutDates?.root?.message}
                          </p>
                        )}
                      </div>

                      <SimpleFormActions
                        isNoColumn
                        onFormReset={handleFormReset}
                        onUpdateReset={() =>
                          setFormValues(singleDynamicConfigData)
                        }
                        isUpdating={!!dynamicConfigId}
                        isLoading={updateCouponLoading || couponCreateLoading}
                      />
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper
          componentCode={FlightComponentCode?.CouponDynamicConfigurationView}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">
                  Coupons Dynamic Configuration List
                </h4>
                <TableSearchBar placeholderText="Enter Supplier or Airline Code" />
              </div>
              <div className="card-body">
                <CouponDynamicConfigurationTable
                  data={allCouponsData}
                  dataLoading={allCouponsLoading}
                  page={page}
                  size={size}
                  refetch={refetch}
                  dynamicConfigId={dynamicConfigId}
                  setDynamicConfigId={setDynamicConfigId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default CouponDynamicConfiguration;
