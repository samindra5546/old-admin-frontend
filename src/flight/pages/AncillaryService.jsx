import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import { convertToTitleCase } from '../../utilities/helperUtils';
import {
  validateAmount,
  validateNumber
} from '../../utilities/validationUtils';
import SupplierAncillaryFields from '../components/AncillaryConfigFields.jsx/SupplierAncillaryFields';
import TravelAncillaryFields from '../components/AncillaryConfigFields.jsx/TravelAncillaryFields';
import TripAddAncillaryFields from '../components/AncillaryConfigFields.jsx/TripAddAncillaryFields';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const AncillaryService = () => {
  const inputFormRef = useRef(null);
  const [ancillaryServiceConfigurationId, setAncillaryServiceConfigurationId] =
    useState(null);
  const { ImageConfiguration = {} } = useConfigurationContext();
  const { page, size, searchParam } = useUrlPagination();

  const SUPPLIER_ADDONS_ANCILLARY_TYPE = 1;
  const TRAVEL_INSURANCE__ANCILLARY_TYPE = 2;
  const NOTIFICATION_ANCILLARY_TYPE = 3;
  const MOBILE_CATEGORY_ANCILLARY_TYPE = 4;
  const LOUNGE_SERVICE_ANCILLARY_TYPE = 5;
  const TRAVEL_AND_LOUNGE_ANCILLARY_TYPES = [
    TRAVEL_INSURANCE__ANCILLARY_TYPE,
    LOUNGE_SERVICE_ANCILLARY_TYPE
  ];


  const TravelInsuranceImageUrlWidth =
    ImageConfiguration?.TravelInsuranceImageUrlWidth;
  const TravelInsuranceImageUrlHeight =
    ImageConfiguration?.TravelInsuranceImageUrlHeight;

  const {
    data: ancillaryConfigurationData = {},
    isLoading: isAncillaryConfigurationDataLoading,
    refetch
  } = useQuery(
    [
      `/api/AncillaryConfiguration/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting ancillary types
  const { data: { data: allAncillaryTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAncillaryServiceTypes'
  ]);

  //getting suppliers
  const { data: { data: allCommonSuppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCommonSuppliers'
  ]);

  const { data: { data: pricingTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPricingType'
  ]);

  //POST Add travel insurance
  const {
    isLoading: isAddAncillaryServiceLoading,
    mutate: addAncillaryServiceMutation
  } = useFlightCreate({
    endpoint: '/api/AncillaryConfiguration/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  const {
    isLoading: isAncillaryServiceUpdateLoading,
    mutate: updateAncillaryServiceMutation
  } = useFlightUpdate({
    endpoint: '/api/AncillaryConfiguration/Update',
    isMultiPart: true,
    onSuccess: () => {
      setAncillaryServiceConfigurationId(null);
      refetch();
      reset();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/AncillaryConfiguration/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/AncillaryConfiguration/Get/${ancillaryServiceConfigurationId}`],
    {
      enabled: !!ancillaryServiceConfigurationId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setAncillaryServiceConfigurationId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // common required schema
  const required = ({ schema, name }) => schema.required(`${name} is required`);

  // helper for conditional field based on ancillaryServiceTypeId
  const whenAncillaryType = (typeIds, schema, name) =>
    yup.mixed().when('ancillaryServiceTypeId', {
      is: (value) =>
        Array.isArray(typeIds) ? typeIds.includes(value) : value === typeIds,
      then: (s) =>
        name
          ? required({ schema: schema || s, name })
          : (schema || s).required(),
      otherwise: (s) => (schema || s).notRequired()
    });

  const whenAncillaryForTripAdd = (typeIds, schema, name) =>
    yup.mixed().when(['ancillaryServiceTypeId', 'isForeignCurrency'], {
      is: (ancillaryType, isForeignCurrency) =>
        Array.isArray(typeIds)
          ? typeIds.includes(ancillaryType) && isForeignCurrency
          : ancillaryType === typeIds,
      then: (s) =>
        name
          ? required({ schema: schema || s, name })
          : (schema || s).required(),
      otherwise: (s) => (schema || s).notRequired()
    });

  const commonImageSchemaValidation = (value, label) => {
    const fileSchema = yup
      .mixed()
      .test(
        'fileSize',
        `Maximum file size 2MB`,
        (v) => v?.size <= 2 * 1024 * 1024
      )
      .required(`${label} is required`);

    const stringSchema = yup.string().trim();

    if (TRAVEL_AND_LOUNGE_ANCILLARY_TYPES.includes(selectedAncillaryTypeId)) {
      if (typeof value === 'object') {
        return fileSchema;
      } else {
        return ancillaryServiceConfigurationId
          ? stringSchema.notRequired()
          : stringSchema.required(`${label} is required`);
      }
    }

    return yup.mixed().notRequired();
  };

  const ancillaryServiceConfigSchema = yup.object().shape({
    ancillaryServiceTypeId: yup
      .number()
      .typeError('Ancillary service type is required.')
      .required('Ancillary Service Type is required.'),
    ancillaryServiceCoverageTypeId: yup
      .number()
      .typeError('Ancillary coverage type is required.')
      .required('Ancillary coverage type is required.'),
    commonSupplierId: yup
      .number()
      .typeError('Common supplier is required.')
      .required('Common supplier is required.'),
    // supplier-addons
    code: whenAncillaryType(
      [SUPPLIER_ADDONS_ANCILLARY_TYPE],
      yup.string().trim().max(50, 'Code should not be more than 50 characters'),
      'Code'
    ),
    amount: whenAncillaryType(
      SUPPLIER_ADDONS_ANCILLARY_TYPE,
      validateAmount(),
      'Amount'
    ),
    shortDescription: whenAncillaryType(
      SUPPLIER_ADDONS_ANCILLARY_TYPE,
      yup
        .string()
        .max(500, 'Short Description should not be more than 500 characters'),
      'Short Description'
    ),
    fullDescription: whenAncillaryType(
      SUPPLIER_ADDONS_ANCILLARY_TYPE,
      yup
        .string()
        .max(1000, 'Full Description should not be more than 1000 characters'),
      'Full Description'
    ),
    // travel-insurance
    productModel: whenAncillaryType(
      TRAVEL_AND_LOUNGE_ANCILLARY_TYPES,
      yup
        .string()
        .max(200, "Product Model length can't be greater than 200 Characters"),
      'Product Model'
    ),
    flightTypeId: whenAncillaryType(
      TRAVEL_AND_LOUNGE_ANCILLARY_TYPES,
      validateNumber(),
      'Flight Type'
    ),

    purchasePriceBDT: whenAncillaryType(
      TRAVEL_AND_LOUNGE_ANCILLARY_TYPES,
      validateAmount(),
      'Purchase Price BDT'
    ),
    sellingPriceBDT: whenAncillaryType(
      TRAVEL_AND_LOUNGE_ANCILLARY_TYPES,
      validateAmount(),
      'Selling Price BDT'
    ),
    // trip-add
    currency: whenAncillaryForTripAdd(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      yup.number(),
      'Currency'
    ),
    pricingType: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      yup.string().trim(),
      'Pricing Type'
    ),
    conversionRate: whenAncillaryForTripAdd(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Conversion Rate'
    ),
    purchasePriceForeign: whenAncillaryForTripAdd(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Purchase Price Foreign'
    ),
    sellingPriceForeign: whenAncillaryForTripAdd(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Selling Price Foreign'
    ),
    bundledPurchasePriceForeign: whenAncillaryForTripAdd(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Bundled Purchase Price Foreign'
    ),
    bundledSellingPriceForeign: whenAncillaryForTripAdd(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Bundled Selling Price Foreign'
    ),
    // shared
    name: whenAncillaryType(
      [
        ...TRAVEL_AND_LOUNGE_ANCILLARY_TYPES,
        NOTIFICATION_ANCILLARY_TYPE,
        MOBILE_CATEGORY_ANCILLARY_TYPE
      ],
      yup
        .string()
        .trim()
        .max(200, 'Name should not be more than 200 characters'),
      'Name'
    ),
    mobileImageUrl: yup.lazy((value) =>
      commonImageSchemaValidation(value, 'Mobile Image')
    ),
    webImageUrl: yup.lazy((value) =>
      commonImageSchemaValidation(value, 'Web Image')
    )
  });

  // hook form
  const { handleSubmit, setValue, control, reset, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(ancillaryServiceConfigSchema),
    defaultValues: {
      currency: 1,
      imageUrl: null,
      mobileImageUrl: null,
      bundledPurchasePriceBDT: 0,
      bundledSellingPriceBDT: 0,
      purchasePriceBDT: 0,
      sellingPriceBDT: 0,
      isForeignCurrency: true,
      isBundledPrice: false,
      isActive: true
    }
  });

  const onSubmit = (data) => {
    let payload = {};

    const commonFields = {
      ancillaryServiceTypeId: data?.ancillaryServiceTypeId,
      ancillaryServiceCoverageTypeId: data?.ancillaryServiceCoverageTypeId,
      commonSupplierId: data?.commonSupplierId,
      purchasePriceBDT: data?.purchasePriceBDT,
      sellingPriceBDT: data?.sellingPriceBDT,
      isActive: data?.isActive ?? true
    };

    const commonImageFields = {
      webImageUrl:
        typeof data.webImageUrl === 'object' ? data.webImageUrl : null,
      mobileImageUrl:
        typeof data.mobileImageUrl === 'object' ? data.mobileImageUrl : null
    };

    if (selectedAncillaryTypeId === SUPPLIER_ADDONS_ANCILLARY_TYPE) {
      payload = {
        ...commonFields,
        code: data?.code,
        fullDescription: data?.fullDescription,
        shortDescription: data?.shortDescription,
        purchasePriceBDT: data?.amount,
        sellingPriceBDT: data?.amount,
        // fields not required for supplier add-ons ancillary
        name: null,
        productModel: null,
        flightTypeId: null,

        currency: null,
        pricingType: null,
        bundledPurchasePriceBDT: null,
        bundledSellingPriceBDT: null,
        conversionRate: null,
        purchasePriceForeign: null,
        sellingPriceForeign: null,
        bundledPurchasePriceForeign: null,
        bundledSellingPriceForeign: null,
        webImageUrl: null,
        mobileImageUrl: null
      };
    } else if (
      TRAVEL_AND_LOUNGE_ANCILLARY_TYPES.includes(selectedAncillaryTypeId)
    ) {
      payload = {
        ...commonFields,
        ...commonImageFields,
        name: data?.name,
        productModel: data?.productModel,
        flightTypeId: data?.flightTypeId,
        // fields not required for travel insurance/lounge ancillary
        code: null,
        fullDescription: null,
        shortDescription: null,

        currency: null,
        pricingType: null,
        conversionRate: null,
        purchasePriceForeign: null,
        sellingPriceForeign: null,
        bundledPurchasePriceForeign: null,
        bundledSellingPriceForeign: null
      };
    } else if (
      selectedAncillaryTypeId === MOBILE_CATEGORY_ANCILLARY_TYPE ||
      selectedAncillaryTypeId === NOTIFICATION_ANCILLARY_TYPE
    ) {
      payload = {
        ...commonFields,
        ...commonImageFields,
        isForeignCurrency: data?.isForeignCurrency,
        currency: data?.currency,
        name: data?.name,
        pricingType: data?.pricingType,
        bundledPurchasePriceBDT: data?.bundledPurchasePriceBDT,
        bundledSellingPriceBDT: data?.bundledSellingPriceBDT,
        conversionRate: data?.conversionRate,
        purchasePriceForeign: data?.purchasePriceForeign,
        sellingPriceForeign: data?.sellingPriceForeign,
        bundledPurchasePriceForeign: data?.bundledPurchasePriceForeign,
        bundledSellingPriceForeign: data?.bundledSellingPriceForeign,
        isBundledPrice: false,
        // fields not required for trip add ancillary
        code: null,
        fullDescription: null,
        shortDescription: null,

        productModel: null,
        flightTypeId: null
      };
    } else {
      payload = data;
    }

    if (ancillaryServiceConfigurationId) {
      payload.id = ancillaryServiceConfigurationId;
      updateAncillaryServiceMutation(payload);
    } else {
      addAncillaryServiceMutation(payload);
    }
  };

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    travelAncillaryFormInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    supplierAncillaryFormInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    TripAddAncillaryFormInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });
    setValue('mobileImageUrl', data.mobileImageFileUrl || null);
    setValue('webImageUrl', data.webImageFileUrl || null);

    setValue(
      'amount',
      (data['purchasePriceBDT'] ?? data['sellingPriceBDT']) || null
    );

    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  const handleFormReset = () => {
    reset();
    setAncillaryServiceConfigurationId(null);
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  // other depended api-calling
  const selectedAncillaryTypeId = watch('ancillaryServiceTypeId');
  const isForeignCurrencyEnabled = watch('isForeignCurrency');
  const conversionRate = watch('conversionRate');
  const purchasePriceForeign = watch('purchasePriceForeign');
  const sellingPriceForeign = watch('sellingPriceForeign');
  const bundledPurchasePriceForeign = watch('bundledPurchasePriceForeign');
  const bundledSellingPriceForeign = watch('bundledSellingPriceForeign');

  //getting ancillary coverage types
  const { data: { data: allAncillaryCoverageTypes = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForAncillaryServiceCoverageTypes?Id=${selectedAncillaryTypeId}`
    ],
    {
      enabled: !!selectedAncillaryTypeId
    }
  );

  const formInputs = [
    {
      name: 'ancillaryServiceTypeId',
      label: 'Ancillary Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allAncillaryTypes
      }
    },
    {
      name: 'ancillaryServiceCoverageTypeId',
      label: 'Coverage Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allAncillaryCoverageTypes
      }
    },
    {
      name: 'commonSupplierId',
      label: 'Common Supplier',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCommonSuppliers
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
    }
  ];

  const travelAncillaryFormInputs = [
    {
      name: 'flightTypeId',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          { id: 1, name: 'Domestic' },
          { id: 2, name: 'International' }
        ]
      }
    },
    {
      inputProps: {
        type: 'hidden'
      }
    },
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'productModel',
      label: 'Product Model',
      required: true
    },
    {
      name: 'purchasePriceBDT',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'sellingPriceBDT',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'webImageUrl',
      label: 'Web Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    },
    {
      name: 'mobileImageUrl',
      label: 'Mobile Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    }
  ];

  const supplierAncillaryFormInputs = [
    {
      name: 'code',
      required: true
    },
    {
      name: 'amount',
      label: 'Amount',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'shortDescription',
      label: 'Short Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'fullDescription',
      label: 'Full Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    }
  ];

  const requiredLabelForeignCurrencyFields = () => {
    return {
      isRequired: isForeignCurrencyEnabled ? true : false,
      label: isForeignCurrencyEnabled ? ' USD' : ''
    };
  };

  const TripAddAncillaryFormInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'pricingType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: pricingTypes
      }
    },
    {
      name: 'isForeignCurrency',
      label: 'Foreign Currency',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Enabled',
        inactiveText: 'Disabled'
      }
    },
    {
      inputProps: { type: 'hidden' }
    },
    {
      name: 'currency',
      label: 'Currency',
      controller: ReactSelectInputController,
      inputProps: {
        readOnly: !isForeignCurrencyEnabled,
        options: [{ id: 1, name: 'USD' }]
      }
    },
    {
      name: 'conversionRate',
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'purchasePriceForeign',
      label: `Purchase Price${requiredLabelForeignCurrencyFields()?.label}`,
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: `Enter Purchase Price in${requiredLabelForeignCurrencyFields()?.label}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'purchasePriceBDT',
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'sellingPriceForeign',
      label: `Selling Price${requiredLabelForeignCurrencyFields()?.label}`,
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: `Enter Selling Price in${requiredLabelForeignCurrencyFields()?.label}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'sellingPriceBDT',
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'bundledPurchasePriceForeign',
      label: `Bundled Purchase Price${requiredLabelForeignCurrencyFields()?.label}`,
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: `Enter Bundled Purchase Price in${requiredLabelForeignCurrencyFields()?.label}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'bundledPurchasePriceBDT',
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'bundledSellingPriceForeign',
      label: `Bundled Selling Price${requiredLabelForeignCurrencyFields()?.label}`,
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: `Enter Bundled Selling Price in${requiredLabelForeignCurrencyFields()?.label}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'bundledSellingPriceBDT',
      required: requiredLabelForeignCurrencyFields()?.isRequired,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'webImageUrl',
      label: 'Web Image',
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    },
    {
      name: 'mobileImageUrl',
      label: 'Mobile Image',
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'ancillaryServiceTypeName',
      headerName: 'Ancillary Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'ancillaryServiceCoverageTypeName',
      headerName: 'Coverage Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'name',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'code',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'commonSupplierName',
      headerName: 'Common Supplier',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'flightTypeName',
      headerName: 'Flight Type'
    },
    {
      field: 'webImageFileUrl',
      headerName: 'Web Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            height={50}
            src={value}
            alt={value}
            className="text-wrap word-break"
          />
        ) : null
    },
    {
      field: 'mobileImageFileUrl',
      headerName: 'Mobile Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            height={50}
            src={value}
            alt={value}
            className="text-wrap word-break"
          />
        ) : null
    },
    {
      field: 'productModel',
      renderCell: ({ value }) => (
        <p title={value?.toString() || ''}>
          {`${value?.toString()?.length > 50 ? `${value?.slice(0, 50)}...` : value || ''}`}
        </p>
      )
    },
    {
      field: 'currencyName',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'pricingTypeName',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'conversionRate',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'purchasePriceBDT',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'sellingPriceBDT',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'purchasePriceForeign',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'sellingPriceForeign',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'bundledPurchasePriceBDT',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'bundledPurchasePriceForeign',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'bundledSellingPriceBDT',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'bundledSellingPriceForeign',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'shortDescription',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'fullDescription',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={ancillaryServiceConfigurationId === row?.id}
                onClick={() => setAncillaryServiceConfigurationId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  function formatDecimal(value) {
    return parseFloat(value)
      .toFixed(2)
      .replace(/\.?0+$/, '');
  }

  useEffect(() => {
    if (
      selectedAncillaryTypeId &&
      (selectedAncillaryTypeId === MOBILE_CATEGORY_ANCILLARY_TYPE ||
        selectedAncillaryTypeId === NOTIFICATION_ANCILLARY_TYPE)
    ) {
      const convertedPurchasedBDT = conversionRate * purchasePriceForeign;
      const convertedSellingBDT = conversionRate * sellingPriceForeign;
      const convertedBundledPurchasedBDT =
        conversionRate * bundledPurchasePriceForeign;
      const convertedBundledSellingBDT =
        conversionRate * bundledSellingPriceForeign;

      setValue('purchasePriceBDT', formatDecimal(convertedPurchasedBDT));
      setValue('sellingPriceBDT', formatDecimal(convertedSellingBDT));
      setValue(
        'bundledPurchasePriceBDT',
        formatDecimal(convertedBundledPurchasedBDT)
      );
      setValue(
        'bundledSellingPriceBDT',
        formatDecimal(convertedBundledSellingBDT)
      );
    }
  }, [
    conversionRate,
    purchasePriceForeign,
    sellingPriceForeign,
    bundledPurchasePriceForeign,
    bundledSellingPriceForeign
  ]);

  useEffect(() => {
    if (
      (selectedAncillaryTypeId === MOBILE_CATEGORY_ANCILLARY_TYPE ||
        selectedAncillaryTypeId === NOTIFICATION_ANCILLARY_TYPE) &&
      !isForeignCurrencyEnabled
    ) {
      setValue('conversionRate', null);
      setValue('purchasePriceForeign', null);
      setValue('purchasePriceBDT', null);
      setValue('sellingPriceForeign', null);
      setValue('sellingPriceBDT', null);
      setValue('bundledPurchasePriceForeign', null);
      setValue('bundledPurchasePriceBDT', null);
      setValue('bundledSellingPriceForeign', null);
      setValue('bundledSellingPriceBDT', null);
    }
  }, [isForeignCurrencyEnabled, selectedAncillaryTypeId]);

  useEffect(() => {
    if (
      ancillaryServiceConfigurationId &&
      singleData?.ancillaryServiceTypeId !== selectedAncillaryTypeId
    ) {
      setValue('ancillaryServiceCoverageTypeId', null);
    } else {
      setValue(
        'ancillaryServiceCoverageTypeId',
        singleData?.ancillaryServiceCoverageTypeId || null
      );
    }
  }, [selectedAncillaryTypeId]);

  useEffect(() => {
    if (
      ancillaryServiceConfigurationId &&
      singleData?.ancillaryServiceTypeId !== selectedAncillaryTypeId
    ) {
      setValue('mobileImageUrl', null);
      setValue('webImageUrl', null);
    } else {
      setValue('mobileImageUrl', singleData?.mobileImageFileUrl || null);
      setValue('webImageUrl', singleData?.webImageFileUrl || null);
    }
  }, [selectedAncillaryTypeId]);

  return (
    <div>
      <PageTitle activeMenu="Ancillary Service" motherMenu="Add Ons" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!ancillaryServiceConfigurationId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {ancillaryServiceConfigurationId ? 'Update' : 'Create'}{' '}
                  Ancillary Service
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    encType="multipart/form-data"
                    className="form-validate"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    {TRAVEL_AND_LOUNGE_ANCILLARY_TYPES.includes(
                      selectedAncillaryTypeId
                    ) && (
                      <TravelAncillaryFields
                        control={control}
                        formInputs={travelAncillaryFormInputs}
                      />
                    )}

                    {selectedAncillaryTypeId ===
                      SUPPLIER_ADDONS_ANCILLARY_TYPE && (
                      <SupplierAncillaryFields
                        control={control}
                        formInputs={supplierAncillaryFormInputs}
                      />
                    )}

                    {(selectedAncillaryTypeId ===
                      MOBILE_CATEGORY_ANCILLARY_TYPE ||
                      selectedAncillaryTypeId ===
                        NOTIFICATION_ANCILLARY_TYPE) && (
                      <TripAddAncillaryFields
                        control={control}
                        formInputs={TripAddAncillaryFormInputs}
                      />
                    )}

                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleData)}
                      isUpdating={!!ancillaryServiceConfigurationId}
                      isLoading={
                        isAddAncillaryServiceLoading ||
                        isAncillaryServiceUpdateLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Ancillary Service List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Name Or Code" />
                  </div>
                </div>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={ancillaryConfigurationData?.data?.data}
                  tableLoading={isAncillaryConfigurationDataLoading}
                />

                <TablePagination
                  totalPages={ancillaryConfigurationData?.data?.totalPages}
                  totalRecords={ancillaryConfigurationData?.data?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </div>
  );
};

export default AncillaryService;
