import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useUserContext } from '../../context/UserProvider';
import { isBeforeCurrentDateTime } from '../../utilities/dateFormatter';
import {
  greaterThanZeroRegExp,
  validateNumber
} from '../../utilities/validationUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CouponTable from '../components/Flight/Coupon/CouponTable';
import PaymentFormTable from '../components/Flight/Coupon/PaymentFormTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { validAndActivationValidationSchemaInject } from '../helpers/commonValidationSchemas';
import { min1Max16TwoDigitAfterDecimalPointRegExp } from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const GENERIC = 1;
const SPECIAL = 2;
const PERKS = 4;

const ALL_USERS = 1;

const Coupon = () => {
  // coupon id setup
  const [couponId, setCouponId] = useState(null);

  // page and size for pagination
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  //getting all coupons data
  const {
    refetch,
    isLoading: allCouponsLoading,
    data: { data: allCouponsData = {} } = {}
  } = useQuery(
    [
      `/api/Coupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //.........getting single coupon data.........//
  const { data: { data: singleCoupon = {} } = {} } = useQuery(
    [`/api/Coupon/Get/${couponId}`],
    {
      enabled: !!couponId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setCouponId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //.........getting payment Method data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPaymentMethods'
  ]);

  //.........getting flight types  data.........//
  const { data: { data: flightTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  const { data: { data: couponTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCouponTypes'
  ]);

  const { data: { data: targetedUsers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTargetedUserTypes'
  ]);

  const { data: { data: mobileOperators = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForMobileOperatorTypes'
  ]);

  const { data: { data: platformTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPlatformTypes'
  ]);

  const { data: { data: otherPlatformTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForOtherPlatformTypes'
  ]);

  const { data: { data: discountTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForDiscountTypes'
  ]);

  const { data: { data: spenderCategories = [] } = {} } = useQuery([
    '/api/SpenderCategory/DropdownForSpenderCategory'
  ]);

  const { data: { data: loyaltyCategories = [] } = {} } = useQuery([
    '/api/LoyaltyCategory/DropdownForLoyaltyCategory'
  ]);

  const { data: { data: allPrtners = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForPartner'
  ]);

  const companyPrefix = useUserContext()?.userData?.companyPrefix ?? 'FT';
  const codeDefaultValue = `${companyPrefix}-`;

  //coupon create validation schema
  const couponSchema = yup.object().shape({
    code: yup
      .string()
      .trim()
      .required('Coupon code is required')
      .min(6, 'Coupon code can not be less than 6 characters')
      .max(10, 'Coupon code can not be more than 10 characters')
      .when('couponType', {
        is: SPECIAL,
        then: (schema) =>
          schema.matches(
            /^[a-zA-Z0-9]*$/,
            'Coupon Code must be alphanumeric for Special Coupon'
          )
      }),
    promotionTitle: yup
      .string()
      .trim()
      .required('Promotional Title is required')
      .max(100, 'Promotional Title should be less than 100 characters'),
    couponType: validateNumber().required('Coupon Type is required'),
    targetedUser: yup
      .number()
      .typeError('Targeted User is required.')
      .required('Targeted User is required'),
    displaySequencePriority: validateNumber()
      .required('Sequence Priority is required')
      .min(1, 'Sequence Priority must be greater than or equal to 1')
      .max(100000, 'Max sequence should be less than 100000'),
    discountType: yup
      .string()
      .trim()
      .when('isDynamicConfigurationEnabled', (value, schema) =>
        !value[0]
          ? schema.required('Discount Type is required')
          : schema.notRequired()
      ),

    discountValue: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .test('isValue', 'Please select discount type', (_, context) => {
        if (
          context.parent.discountValue === undefined ||
          context.parent.discountValue === null ||
          context.parent.discountValue === '' ||
          !context.parent.discountValue
        ) {
          return true;
        }

        return (
          !!context.parent.discountType ||
          !!context.parent.isDynamicConfigurationEnabled
        );
      })
      .when('isDynamicConfigurationEnabled', (_, schema, context) => {
        const { discountType, isDynamicConfigurationEnabled } = context.parent;

        if (discountType === 'P') {
          return schema
            .required('Discount Value is required.')
            .test(
              'greaterThanZero',
              'Discount Rate must be greater than 0 and less than or equal to 50',
              (value) => parseFloat(value) > 0 && parseFloat(value) <= 50
            );
        } else if (
          discountType === 'F' &&
          isDynamicConfigurationEnabled === false
        ) {
          return schema
            .required('Discount Value is required.')
            .test(
              'greaterThanZeroLessThan100000',
              'Discount Value must be greater than 0 and less than or equal to 100000, with up to 2 decimal places',
              (value) =>
                parseFloat(value) > 0 &&
                parseFloat(value) <= 100000 &&
                greaterThanZeroRegExp?.exec(value)
            )
            .test(
              'notMoreThanMaximumDiscount',
              'Discount Value cannot exceed Maximum Discount Amount',
              function (value) {
                const max = parseFloat(this.parent.maximumDiscountAmount);
                return isNaN(max) || parseFloat(value) <= max;
              }
            )
            .test(
              'notMoreThanMinimumSales',
              'Discount Value cannot exceed Minimum Base Price',
              function (value) {
                const minSales = parseFloat(this.parent.minimumSalesAmount);
                return isNaN(minSales) || parseFloat(value) <= minSales;
              }
            );
        } else {
          return schema.notRequired();
        }
      }),

    description: yup
      .string()
      .trim()
      .required('Description is required')
      .max(500, 'Description should be less than 500 characters'),
    flightType: yup.number().nullable().notRequired(),
    maximumDiscountAmount: yup
      .string()
      .trim()
      .required('Maximum Discount Amount is required.')
      .test(
        'greaterThanZero',
        'Value must be greater than 0 with up to 2 decimal places',
        (value) => {
          return !!(
            parseFloat(value) > 0 &&
            min1Max16TwoDigitAfterDecimalPointRegExp?.exec(value)
          );
        }
      ),
    minimumSalesAmount: yup
      .number()
      .typeError('Minimum Base Price is required.')
      .transform((v, o) => (o === '' ? undefined : v))
      .required('Minimum Base Price is required.')
      .min(1, 'Minimum Base Price must be greater Zero(0).'),
    couponPaymentMethods: yup
      .array()
      .when('couponType', {
        is: (couponType) => couponType === GENERIC,
        then: (schema) =>
          schema.of(
            yup.object().shape({
              paymentMethodId: validateNumber().required(
                'Must select a payment method'
              ),
              isBank: yup
                .bool()
                .transform((_, o) => Boolean(o))
                .notRequired(),
              couponBankBinInfos: yup
                .array()
                .of(yup.object().shape({ id: validateNumber() }))
                .when('isBank', {
                  is: true,
                  then: (schema) =>
                    schema.min(1, 'Please select at least one bin to proceed'),
                  otherwise: (schema) => schema.notRequired()
                })
            })
          ),
        otherwise: (schema) => schema.notRequired()
      })

      .test(
        'noDuplicatePaymentMethods',
        'Cannot add duplicate payment methods',
        (value = []) => {
          const paymentMethodIds = value.map((e) => e?.paymentMethodId);
          return paymentMethodIds.length === new Set(paymentMethodIds).size;
        }
      ),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired(),
    perUserUsageLimit: validateNumber()
      .notRequired()
      .max(99, 'Maximum length not more than 99'),
    totalUsageLimit: validateNumber()
      .notRequired()
      .max(1000000, 'Maximum length not more than 1000000')
      .integer('Total Usage Limit should be an integer'),
    couponMobileOperators: yup.array().when('couponType', {
      is: (couponType) => couponType === PERKS,
      then: (schema) =>
        schema
          .of(
            yup.object().shape({
              id: validateNumber().required('Mobile Operator is required')
            })
          )
          .length(1, 'Exact one mobile operator required'),
      otherwise: (schema) => schema.notRequired()
    }),
    partnerId: yup.number().when(['isAutoGenerated', 'couponType'], {
      is: (isAutoGenerated, couponType) =>
        isAutoGenerated && couponType === SPECIAL,
      then: () => validateNumber().required('Partner is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    numberOfCoupon: yup.number().when(['isAutoGenerated', 'couponType'], {
      is: (isAutoGenerated, couponType) =>
        isAutoGenerated && couponType === SPECIAL,
      then: () =>
        validateNumber()
          .required('Number of coupon is required')
          .min(1, 'Number of coupon must be greater than 0'),
      otherwise: (schema) => schema.notRequired()
    }),
    perCouponUsageLimit: yup.number().when(['isAutoGenerated', 'couponType'], {
      is: (isAutoGenerated, couponType) =>
        isAutoGenerated && couponType === SPECIAL,
      then: () =>
        validateNumber()
          .required('Per Coupon Usage Limit is required')
          .min(1, 'Number of coupon must be greater than 0'),
      otherwise: (schema) => schema.notRequired()
    })
  });

  const couponSchemaWithDate = validAndActivationValidationSchemaInject(
    couponSchema,
    singleCoupon
  );

  const defaultValues = {
    code: codeDefaultValue,
    promotionTitle: '',
    couponType: null,
    targetedUser: null,
    couponSpenderCategories: [],
    couponLoyaltyCategories: [],
    flightType: null,
    displaySequencePriority: null,
    discountType: null,
    discountValue: '',
    maximumDiscountAmount: '',
    minimumSalesAmount: '',
    activationStart: null,
    activationEnd: null,
    validFrom: null,
    validTo: null,
    perUserUsageLimit: null,
    totalUsageLimit: null,
    resourcePath: '',
    externalLink: '',
    isDynamicConfigurationEnabled: false,
    isPushNotificationSent: false,
    isActive: true,
    isAllowWithCoupon: false,
    isForComboFare: false,
    description: '',
    couponPlatforms: [],
    couponOtherPlatforms: [],
    couponMobileOperators: [],
    couponPaymentMethods: [{}],
    isAutoGenerated: false,
    partnerId: null,
    numberOfCoupon: null,
    perCouponUsageLimit: null,
    isBinFraudAllowed: false
  };

  // coupon submit form
  const {
    handleSubmit,
    setFocus,
    control,
    reset,
    watch,
    setValue,
    clearErrors,
    trigger,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(couponSchemaWithDate),
    defaultValues
  });

  const couponType = watch('couponType');
  const isAutoGenerated = watch('isAutoGenerated');
  const numberOfCoupon = watch('numberOfCoupon');
  const perCouponUsageLimit = watch('perCouponUsageLimit');
  const isDynamicConfigurationEnabled = watch('isDynamicConfigurationEnabled');

  useEffect(() => {
    if (couponType === GENERIC) {
      setValue('targetedUser', ALL_USERS);
      setValue('couponSpenderCategories', []);
      setValue('couponLoyaltyCategories', []);
      setValue('couponMobileOperators', []);
    }
    if (couponType === PERKS) {
      setValue('targetedUser', ALL_USERS);
      setValue('couponSpenderCategories', []);
      setValue('couponLoyaltyCategories', []);
      setValue('perUserUsageLimit', null);
      setValue('totalUsageLimit', null);
      setValue('couponPlatforms', []);
      setValue('couponOtherPlatforms', []);
      setValue('resourcePath', '');
      setValue('externalLink', '');
    }
    if (couponType === SPECIAL) {
      setValue('couponMobileOperators', []);
    }
  }, [couponType]);

  useEffect(() => {
    couponType && trigger('code');
    couponType !== GENERIC && clearErrors('couponPaymentMethods');
  }, [couponType]);

  useEffect(() => {
    if (couponType !== SPECIAL) {
      setValue('isAllowWithCoupon', false);
    }
  }, [couponType]);

  useEffect(() => {
    trigger('discountValue');
  }, [watch('maximumDiscountAmount'), watch('minimumSalesAmount')]);

  useEffect(() => {
    if (watch('discountType')) {
      clearErrors('discountValue');
    }
  }, [watch('discountType')]);

  useEffect(() => {
    if (isDynamicConfigurationEnabled) {
      clearErrors('discountValue');
      clearErrors('discountType');
      setValue('discountType', 'F');
      setValue('discountValue', 0);
    } else {
      setValue('discountType', singleCoupon?.discountType);
      setValue('discountValue', singleCoupon?.discountValue);
    }
  }, [isDynamicConfigurationEnabled]);

  useEffect(() => {
    if (couponType === SPECIAL && isAutoGenerated) {
      const value = (numberOfCoupon || 0) * (perCouponUsageLimit || 0);
      setValue('totalUsageLimit', value);
    } else if (!isAutoGenerated && !couponId) {
      setValue('totalUsageLimit', null);
    }
  }, [
    couponType,
    isAutoGenerated,
    numberOfCoupon,
    perCouponUsageLimit,
    setValue
  ]);

  useEffect(() => {
    if (!isAutoGenerated) {
      setValue('partnerId', null);
      setValue('perCouponUsageLimit', 0);
      setValue('numberOfCoupon', 0);
    }
    if (isAutoGenerated) {
      setValue('perUserUsageLimit', null);
    }
  }, [isAutoGenerated, setValue]);

  useEffect(() => {
    if (couponType !== GENERIC) {
      setValue('couponPaymentMethods', [{}]);
    }
  }, [couponType]);

  // form submit handler
  const onSubmit = (data) => {
    const payload = {
      ...data,
      discountRate: isDynamicConfigurationEnabled ? 0 : data?.discountRate,
      numberOfCoupon: data?.numberOfCoupon ?? 0,
      perCouponUsageLimit: data?.perCouponUsageLimit ?? 0,
      couponPaymentMethods:
        couponType === GENERIC ? data?.couponPaymentMethods : []
    };

    if (!couponId) {
      couponCreateMutate(payload);
    } else {
      payload['id'] = couponId;
      updateCouponMutation(payload);
    }
  };

  // Add Mutation
  const { mutate: couponCreateMutate, isLoading: couponCreateLoading } =
    useFlightCreate({
      endpoint: '/api/Coupon/Add',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
      }
    });

  // Update Mutation
  const { mutate: updateCouponMutation, isLoading: updateCouponLoading } =
    useFlightUpdate({
      endpoint: '/api/Coupon/Update',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
        setCouponId(null);
      }
    });

  const formInputs = [
    {
      name: 'code',
      required: true,
      inputProps: {
        readOnly: !!isAutoGenerated && couponId
      }
    },
    {
      name: 'promotionTitle',
      required: true
    },
    {
      name: 'couponType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: couponTypes,
        readOnly: !!couponId
      }
    },
    {
      name: 'targetedUser',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: targetedUsers,
        readOnly: couponType === GENERIC || couponType === PERKS
      }
    },
    {
      name: 'couponSpenderCategories',
      label: 'Spender Categories',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: spenderCategories,
        readOnly: couponType === GENERIC || couponType === PERKS
      }
    },
    {
      name: 'couponLoyaltyCategories',
      label: 'Loyalty Categories',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: loyaltyCategories,
        readOnly: couponType === GENERIC || couponType === PERKS
      }
    },
    {
      name: 'flightType',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: flightTypes
      }
    },
    {
      name: 'displaySequencePriority',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'discountType',
      label: 'Discount Type',
      controller: ReactSelectInputController,
      required: !isDynamicConfigurationEnabled,
      inputProps: {
        options: discountTypes,
        readOnly: !!isDynamicConfigurationEnabled
      }
    },
    {
      name: 'discountValue',
      label: `Discount ${watch('discountType') === 'P' ? 'Rate' : 'Value'}`,
      required: !isDynamicConfigurationEnabled,
      inputProps: {
        type: 'number',
        placeholder: `Enter discount ${watch('discountType') === 'P' ? 'rate' : 'value'}`,
        readOnly: !!isDynamicConfigurationEnabled
      }
    },
    {
      name: 'maximumDiscountAmount',
      label: 'Max Discount Amount',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'minimumSalesAmount',
      label: 'Min Base Price',
      required: !(couponType === PERKS),
      inputProps: {
        type: 'number',
        placeholder: 'Enter Minimum Base Price'
      }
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
        // readOnly: isBeforeCurrentDateTime(
        //   singleCoupon?.activationStart ?? singleCoupon?.validFrom
        // ),
        min: new Date(),
        max: watch('validFrom')
      }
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
        // readOnly: isBeforeCurrentDateTime(
        //   singleCoupon?.activationEnd ?? singleCoupon?.validTo
        // ),
        min: watch('activationStart') || new Date(),
        max: watch('validTo')
      }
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
        readOnly: isBeforeCurrentDateTime(singleCoupon?.validFrom),
        min: new Date()
      }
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
        readOnly: isBeforeCurrentDateTime(singleCoupon?.validTo),
        min: watch('validFrom') || new Date()
      }
    },
    {
      name: 'perUserUsageLimit',
      inputProps: {
        type: 'number',
        readOnly: couponType === PERKS || isAutoGenerated
      }
    },
    {
      name: 'totalUsageLimit',
      inputProps: {
        type: 'number',
        readOnly:
          couponType === PERKS || (couponType === SPECIAL && isAutoGenerated)
      }
    },
    {
      name: 'resourcePath',
      label: 'Blog Resource Path',
      inputProps: {
        readOnly: couponType === PERKS
      }
    },
    {
      name: 'externalLink',
      inputProps: {
        readOnly: couponType === PERKS
      }
    },
    {
      name: 'isDynamicConfigurationEnabled',
      label: 'Dynamic Configuration',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Enable',
        inactiveText: 'Disable'
      }
    },
    {
      name: 'isPushNotificationSent',
      label: 'Push Notification',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    {
      name: 'isAllowWithCoupon',
      label: 'Offer Allow',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      },
      hidden: couponType !== SPECIAL
    },
    {
      name: 'isForComboFare',
      label: 'Combo Fare',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Enable',
        inactiveText: 'Disable'
      }
    },
    {
      name: 'isAutoGenerated',
      label: 'Auto Generated',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        readOnly: singleCoupon?.id
      },
      hidden: couponType !== SPECIAL
    },
    {
      name: 'isBinFraudAllowed',
      label: 'Bin Fraud Allowed',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      },
      hidden: couponType !== GENERIC
    },
    {
      label: 'Partner',
      name: 'partnerId',
      required: isAutoGenerated,
      controller: ReactSelectInputController,
      inputProps: {
        options: allPrtners,
        readOnly: !!couponId && isAutoGenerated
      },
      hidden: !isAutoGenerated
    },
    {
      name: 'numberOfCoupon',
      required: isAutoGenerated,
      inputProps: {
        type: 'number',
        readOnly: !!couponId && isAutoGenerated
      },
      hidden: !isAutoGenerated
    },
    {
      name: 'perCouponUsageLimit',
      required: isAutoGenerated,
      inputProps: {
        type: 'number',
        readOnly: !!couponId && isAutoGenerated
      },
      hidden: !isAutoGenerated
    },
    {
      name: 'couponPlatforms',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: platformTypes,
        readOnly: couponType === PERKS
      }
    },
    {
      name: 'couponOtherPlatforms',
      label: 'Other Platforms',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: otherPlatformTypes,
        readOnly: couponType === PERKS
      }
    },
    {
      name: 'couponMobileOperators',
      label: 'Mobile Operators',
      required: couponType === PERKS,
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: mobileOperators,
        readOnly: couponType === GENERIC || couponType === SPECIAL
      }
    },
    {
      name: 'description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  const filterFormInputs = formInputs.filter((input) => !input.hidden);

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankBinInfo'
  ]);

  const setFormValues = (data) => {
    reset(defaultValues);

    const mapCouponBankBinInfos = (bin, paymentMethodBankInfo) => {
      return paymentMethodBankInfo.find(
        (item) => item.id === bin?.bankBinInfoId
      );
    };

    const mapCouponPaymentMethods = (method, paymentMethodBankInfo) => {
      return {
        paymentMethodId: method?.paymentMethodId || '',
        couponBankBinInfos: method?.couponBankBinInfos?.map((bin) =>
          mapCouponBankBinInfos(bin, paymentMethodBankInfo)
        )
      };
    };

    const payload = {
      code: data?.code,
      promotionTitle: data?.promotionTitle,
      couponType: data?.couponType,
      targetedUser: data?.targetedUser,
      couponSpenderCategories: data?.couponSpenderCategories,
      couponLoyaltyCategories: data?.couponLoyaltyCategories,
      flightType: data?.flightType,
      displaySequencePriority: data?.displaySequencePriority,
      discountType: data?.discountType,
      discountValue: data?.discountValue || '',
      maximumDiscountAmount: data?.maximumDiscountAmount ?? '',
      minimumSalesAmount: data?.minimumSalesAmount ?? '',
      activationStart: data?.activationStart,
      activationEnd: data?.activationEnd,
      validFrom: data?.validFrom,
      validTo: data?.validTo,
      perUserUsageLimit: data?.perUserUsageLimit,
      totalUsageLimit: data?.totalUsageLimit,
      resourcePath: data?.resourcePath,
      externalLink: data?.externalLink,
      isDynamicConfigurationEnabled: data?.isDynamicConfigurationEnabled,
      isPushNotificationSent: data?.isPushNotificationSent,
      isActive: data?.isActive,
      isAllowWithCoupon: data?.isAllowWithCoupon,
      isForComboFare: data?.isForComboFare,
      isBinFraudAllowed: data?.isBinFraudAllowed,
      description: data?.description,
      couponPlatforms: data?.couponPlatforms,
      couponOtherPlatforms: data?.couponOtherPlatforms,
      couponMobileOperators: data?.couponMobileOperators,
      couponPaymentMethods: data?.couponPaymentMethods?.map((method) =>
        mapCouponPaymentMethods(method, paymentMethodBankInfo)
      ),
      isAutoGenerated: data?.isAutoGenerated,
      partnerId: data?.partnerId ?? null,
      numberOfCoupon: data?.numberOfCoupon ?? null,
      perCouponUsageLimit: data?.perCouponUsageLimit ?? null
    };

    reset(payload);

    setFocus('code');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Coupon" motherMenu="Promotion" />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!couponId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {couponId ? 'Update' : 'Create'} Coupon
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={filterFormInputs}
                    />

                    <div className="row">
                      <div>
                        <hr />
                      </div>
                      <div>
                        <PaymentFormTable
                          control={control}
                          watch={watch}
                          paymentMethodTypeData={paymentMethodOptions}
                          paymentMethodBankBinInfo={paymentMethodBankInfo}
                          setValue={setValue}
                          couponType={couponType}
                        />
                        {!!errors?.couponPaymentMethods?.root && (
                          <p className="text-danger mb-4 mx-2">
                            {errors?.couponPaymentMethods?.root?.message}
                          </p>
                        )}
                      </div>

                      <SimpleFormActions
                        isNoColumn
                        onFormReset={() => {
                          reset(defaultValues);
                          setCouponId(null);
                        }}
                        onUpdateReset={() => setFormValues(singleCoupon)}
                        isUpdating={!!couponId}
                        isLoading={updateCouponLoading || couponCreateLoading}
                      />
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
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Coupons List</h4>
                <TableSearchBar placeholderText="Enter Coupon Code" />
              </div>
              <div className="card-body">
                <CouponTable
                  data={allCouponsData}
                  dataLoading={allCouponsLoading}
                  page={page}
                  size={size}
                  refetch={refetch}
                  couponId={couponId}
                  setCouponId={setCouponId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Coupon;
