import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import CheckBoxInputController from '../../common/components/FormComponents/CheckBoxInputController';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { validateNumber } from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsUpdate from '../hooks/useCmsUpdate';

const IMAGE_MAX_SIZE = 2 * 1024 * 1024;
const IMAGE_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'image/webp'
];

const travelAlertPositionOptions = [
  { id: 1, name: 'Route Wise Search Result Page' },
  { id: 2, name: 'After Booking Before Payment' },
  { id: 3, name: 'Ticket Copy' },
  { id: 4, name: 'Button of Flight Card' }
];

const ROUTE_WISE_SEARCH_RESULT_POSITION_ID = 1;

const tripTypeOptions = [
  { id: 1, name: 'OneWay' },
  { id: 2, name: 'RoundTrip' },
  { id: 3, name: 'MultiCity' }
];

const stopoverOptions = [
  { id: 1, name: '1+ Stop' },
  { id: 2, name: '2+ Stop' },
  { id: 3, name: '3+ Stop' },
  { id: 4, name: '4+ Stop' }
];

const isValidImageType = (value) => {
  if (!value || typeof value === 'string') return true;
  return IMAGE_ALLOWED_TYPES.includes(value?.type);
};

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const mapSelectedList = (value, options = []) => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (typeof item === 'object' && item !== null) {
        const id = item?.id ?? item?.Id ?? item?.value;
        if (id == null) return null;

        return {
          id,
          name:
            item?.name ||
            item?.displayName ||
            item?.displayText ||
            options.find((option) => Number(option?.id) === Number(id))?.name ||
            ''
        };
      }

      const found = options.find(
        (option) => Number(option?.id) === Number(item)
      );
      return found
        ? { id: found.id, name: found.name }
        : { id: item, name: '' };
    })
    .filter(Boolean);
};

const normalizeIdValue = (value) => {
  if (value == null || value === '') return null;

  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? value : numberValue;
};

const isRouteWiseSearchResultPosition = (value) => {
  const selected = Array.isArray(value) ? value[0] : value;
  const id = normalizeIdValue(
    typeof selected === 'object' && selected !== null
      ? (selected?.id ?? selected?.Id ?? selected?.value)
      : selected
  );

  return Number(id) === ROUTE_WISE_SEARCH_RESULT_POSITION_ID;
};

const mapIdCollection = (value) =>
  (Array.isArray(value) ? value : [])
    .map((item) => normalizeIdValue(item?.id))
    .filter((id) => id != null)
    .map((id) => ({ id }));

const mapIdCollectionOrNull = (value) => {
  const mapped = mapIdCollection(value);
  return mapped.length ? mapped : null;
};

const mapSingleIdSelection = (value) => {
  const selected = Array.isArray(value) ? value[0] : value;
  const id = normalizeIdValue(
    typeof selected === 'object'
      ? (selected?.id ?? selected?.Id ?? selected?.value)
      : selected
  );
  return id == null ? null : { id };
};

const toArrayValue = (value) => {
  if (Array.isArray(value)) return value;
  if (value == null) return [];
  return [value];
};

const mapSelectedSingle = (value, options = []) => {
  const selectedList = mapSelectedList(toArrayValue(value), options);
  return normalizeIdValue(selectedList?.[0]?.id);
};

const normalizeDateForDisplay = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return value;

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toISOString();
};

const TravelAlert = () => {
  const inputFormRef = useRef(null);
  const [travelAlertId, setTravelAlertId] = useState(null);
  const minDate = useMemo(() => new Date(), [travelAlertId]);
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    name: '',
    note: '',
    position: null,
    externalLink: '',
    supplier: null,
    airline: null,
    stopover: null,
    webImagePath: undefined,
    mobileImagePath: undefined,
    validFrom: null,
    validTo: null,
    activationStart: null,
    activationEnd: null,
    passportIssuingCountries: [],
    isActive: true,
    tripTypes: [],
    originAirport: null,
    originCities: null,
    originCountries: null,
    destinationAirports: [],
    destinationCities: [],
    destinationCountries: [],
    transitAirports: [],
    transitCountries: [],
    isAirportActive: false,
    isCityActive: false,
    isCountryActive: false,
    isTransitAirportActive: false,
    isTransitCountryActive: false
  };

  const imageSchema = () =>
    yup.lazy((value) => {
      if (typeof value === 'object') {
        return yup
          .mixed()
          .notRequired()
          .test(
            'fileFormat',
            'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
            isValidImageType
          )
          .test('fileSize', 'Maximum file size 2MB', (file) => {
            return !file || file?.size <= IMAGE_MAX_SIZE;
          });
      }

      return yup.string().trim().notRequired();
    });

  const schema = yup.object().shape({
    name: yup
      .string()
      .trim()
      .required('Name is required')
      .max(200, 'Name should be less than 200 characters'),
    note: yup
      .string()
      .trim()
      .required('Note is required')
      .max(5000, 'Note should be less than 5000 characters'),
    position: validateNumber().required('Position is required'),
    externalLink: yup
      .string()
      .trim()
      .nullable()
      .url('Please input a valid URL')
      .max(2000, 'External Link should be less than 2000 characters'),
    webImagePath: imageSchema('Web Image'),
    mobileImagePath: imageSchema('Mobile Image'),
    validFrom: yup
      .date()
      .typeError('Valid From is required')
      .required('Valid From is required'),
    validTo: yup
      .date()
      .typeError('Valid To is required')
      .required('Valid To is required')
      .min(
        yup.ref('validFrom'),
        'Valid To must be greater than or equal to Valid From'
      ),
    activationStart: yup.date().nullable().notRequired(),
    activationEnd: yup.date().nullable().notRequired(),
    passportIssuingCountries: yup
      .array()
      .nullable()
      .when('position', (position, schema) =>
        isRouteWiseSearchResultPosition(position)
          ? schema.notRequired()
          : schema
              .min(1, 'Passport Issuing Country is required')
              .required('Passport Issuing Country is required')
      ),
    tripTypes: yup.array().min(1, 'Trip Types are required'),
    stopover: validateNumber().nullable().notRequired(),
    airline: yup
      .mixed()
      .nullable()
      .when('position', (position, schema) =>
        isRouteWiseSearchResultPosition(position)
          ? schema.notRequired()
          : schema.required('Airline is required')
      ),
    supplier: yup
      .number()
      .transform((parsedValue, originalValue) =>
        originalValue === '' ||
        (Array.isArray(originalValue) && originalValue.length === 0) ||
        isNaN(originalValue)
          ? null
          : parsedValue
      )
      .when('position', (position, schema) =>
        isRouteWiseSearchResultPosition(position)
          ? schema.notRequired()
          : schema.required('Supplier is required')
      ),
    originAirport: yup.mixed().nullable().notRequired(),
    originCities: yup.mixed().nullable().notRequired(),
    originCountries: yup.mixed().nullable().notRequired(),
    destinationAirports: yup.array().notRequired(),
    destinationCities: yup.array().notRequired(),
    destinationCountries: yup.array().notRequired(),
    transitAirports: yup.array().notRequired(),
    transitCountries: yup.array().notRequired(),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam?.trim()) queryParams.append('Name', searchParam.trim());

    return queryParams.toString();
  };

  const {
    isLoading: allTravelAlertLoading,
    refetch,
    data: { data: allTravelAlertResponse = {} } = {}
  } = useQuery([`/api/TravelAlert/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allTravelAlert = normalizeListData(allTravelAlertResponse);

  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirports'
  ]);
  const { data: { data: cities = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCities'
  ]);
  const { data: { data: countries = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCountries'
  ]);
  const { data: { data: nationalityOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForNationalities'
  ]);
  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliers'
  ]);
  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const { handleSubmit, setValue, reset, setFocus, control, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const isAirportActive = watch('isAirportActive');
  const isCityActive = watch('isCityActive');
  const isCountryActive = watch('isCountryActive');
  const isTransitAirportActive = watch('isTransitAirportActive');
  const isTransitCountryActive = watch('isTransitCountryActive');
  const selectedPosition = watch('position');
  const isRouteWiseSearchResult =
    isRouteWiseSearchResultPosition(selectedPosition);

  const { refetch: singleTravelAlertRefetch } = useQuery(
    [`/api/TravelAlert/Get/${travelAlertId}`],
    {
      enabled: !!travelAlertId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data, { asDuplicate: isDuplicateMode });
        if (isDuplicateMode) {
          setIsDuplicateMode(false);
          Swal.fire(
            'Copied!',
            'Click submit to create the new Travel Alert.',
            'success'
          );
        }
      },
      onError: (response) => {
        setIsDuplicateMode(false);
        setTravelAlertId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/TravelAlert/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/TravelAlert/Update',
    isMultiPart: true,
    onSuccess: () => {
      reset(defaultValues);
      setTravelAlertId(null);
      refetch();
    }
  });

  const onSubmit = (data) => {
    const getImagePayloadValue = (value) => {
      if (typeof value === 'object') return value;
      if (typeof value === 'string' && value.trim()) return value;
      return null;
    };

    const payload = {
      name: data?.name?.trim(),
      note: data?.note?.trim(),
      position: Number(data?.position),
      externalLink: data?.externalLink?.trim() || null,
      webImagePath: getImagePayloadValue(data?.webImagePath),
      mobileImagePath: getImagePayloadValue(data?.mobileImagePath),
      validFrom: data?.validFrom || null,
      validTo: data?.validTo || null,
      activationStart: data?.activationStart || null,
      activationEnd: data?.activationEnd || null,
      passportIssuingCountries: mapIdCollectionOrNull(
        data?.passportIssuingCountries
      ),
      isActive: data?.isActive ?? true,
      TripTypes: mapIdCollectionOrNull(data?.tripTypes),
      Stopover: data?.stopover,
      Supplier: mapSingleIdSelection(data?.supplier),
      Airline: mapSingleIdSelection(data?.airline),
      OriginAirport: isAirportActive
        ? mapSingleIdSelection(data?.originAirport)
        : null,
      OriginCity: isCityActive
        ? mapSingleIdSelection(data?.originCities)
        : null,
      OriginCountry: isCountryActive
        ? mapSingleIdSelection(data?.originCountries)
        : null,
      DestinationAirports: isAirportActive
        ? mapIdCollectionOrNull(data?.destinationAirports)
        : null,
      DestinationCities: isCityActive
        ? mapIdCollectionOrNull(data?.destinationCities)
        : null,
      DestinationCountries: isCountryActive
        ? mapIdCollectionOrNull(data?.destinationCountries)
        : null,
      TransitAirports: isTransitAirportActive
        ? mapIdCollectionOrNull(data?.transitAirports)
        : null,
      TransitCountries: isTransitCountryActive
        ? mapIdCollectionOrNull(data?.transitCountries)
        : null,
      IsWebImageDeleted: !data?.mobileImagePath,
      IsMobileImageDeleted: !data?.webImagePath
    };

    if (travelAlertId) {
      updateMutate({ ...payload, id: travelAlertId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}, { asDuplicate = false } = {}) => {
    setTravelAlertId(asDuplicate ? null : data?.id);

    const travelAlertName = (data?.name || data?.title || '').trim();
    setValue(
      'name',
      asDuplicate ? `${travelAlertName} - copy` : travelAlertName
    );
    setValue('note', data?.note || data?.description || '');
    setValue('position', data?.position ?? null);
    setValue('externalLink', data?.externalLink || '');
    setValue(
      'webImagePath',
      asDuplicate ? undefined : data?.webImageUrl || data?.webImagePath
    );
    setValue(
      'mobileImagePath',
      asDuplicate ? undefined : data?.mobileImageUrl || data?.mobileImagePath
    );
    setValue('validFrom', data?.validFrom || data?.startFrom || null);
    setValue('validTo', data?.validTo || data?.startTo || null);
    setValue('activationStart', data?.activationStart || null);
    setValue('activationEnd', data?.activationEnd || null);
    setValue(
      'passportIssuingCountries',
      mapSelectedList(
        data?.nationalityOptions ||
          data?.passportIssuingCountries ||
          data?.nationalityOptions ||
          (data?.nationalityOptions != null ? [data?.nationality] : []) ||
          (data?.passportIssuingCountries != null
            ? [data?.passportIssuingCountries]
            : []),
        nationalityOptions
      )
    );
    setValue('isActive', data?.isActive ?? true);
    setValue(
      'tripTypes',
      mapSelectedList(
        data?.TripTypes || data?.tripTypes || data?.tripTypeIds || [],
        tripTypeOptions
      )
    );
    setValue('stopover', data?.stopover);
    setValue('airline', mapSelectedSingle(data?.airline));
    setValue('supplier', mapSelectedSingle(data?.supplier));
    setValue(
      'originAirport',
      mapSelectedSingle(
        data?.OriginAirport ||
          data?.originAirport ||
          data?.originAirports ||
          data?.originAirportIds,
        airports
      )
    );
    setValue(
      'originCities',
      mapSelectedSingle(
        data?.OriginCity ||
          data?.originCity ||
          data?.originCities ||
          data?.originCityIds,
        cities
      )
    );
    setValue(
      'originCountries',
      mapSelectedSingle(
        data?.OriginCountry ||
          data?.originCountry ||
          data?.originCountries ||
          data?.originCountryIds,
        countries
      )
    );
    setValue(
      'destinationAirports',
      mapSelectedList(
        data?.DestinationAirports ||
          data?.destinationAirports ||
          data?.destinationAirportIds ||
          toArrayValue(data?.destinationAirport),
        airports
      )
    );
    setValue(
      'destinationCities',
      mapSelectedList(
        data?.DestinationCities ||
          data?.destinationCities ||
          data?.destinationCityIds ||
          toArrayValue(data?.destinationCity),
        cities
      )
    );
    setValue(
      'destinationCountries',
      mapSelectedList(
        data?.DestinationCountries ||
          data?.destinationCountries ||
          data?.destinationCountryIds ||
          toArrayValue(data?.destinationCountry),
        countries
      )
    );
    setValue(
      'transitAirports',
      mapSelectedList(
        data?.TransitAirports ||
          data?.transitAirports ||
          data?.transitAirportIds ||
          toArrayValue(data?.transitAirport),
        airports
      )
    );
    setValue(
      'transitCountries',
      mapSelectedList(
        data?.TransitCountries ||
          data?.transitCountries ||
          data?.transitCountryIds ||
          toArrayValue(data?.transitCountry),
        countries
      )
    );
    setValue(
      'isAirportActive',
      Boolean(
        data?.originAirport ||
        (data?.originAirports || data?.originAirportIds || [])?.length ||
        (data?.destinationAirports || data?.destinationAirportIds || [])?.length
      )
    );
    setValue(
      'isCityActive',
      Boolean(
        data?.originCity ||
        (data?.originCities || data?.originCityIds || [])?.length ||
        (data?.destinationCities || data?.destinationCityIds || [])?.length
      )
    );
    setValue(
      'isCountryActive',
      Boolean(
        data?.originCountry ||
        (data?.originCountries || data?.originCountryIds || [])?.length ||
        (data?.destinationCountries || data?.destinationCountryIds || [])
          ?.length
      )
    );
    setValue(
      'isTransitAirportActive',
      Boolean((data?.transitAirports || data?.transitAirportIds || [])?.length)
    );
    setValue(
      'isTransitCountryActive',
      Boolean((data?.transitCountries || data?.transitCountryIds || [])?.length)
    );
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDuplicate = (id) => {
    if (!id) return;

    setIsDuplicateMode(true);
    setTravelAlertId(id);
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'validFrom',
      headerName: 'Valid From',
      renderCell: ({ row, value }) =>
        prettyDateTime(
          normalizeDateForDisplay(
            value || row?.validFrom || row?.startFrom || row?.activationStart
          ),
          true
        ) || 'N/A'
    },
    {
      field: 'validTo',
      headerName: 'Valid To',
      renderCell: ({ row, value }) =>
        prettyDateTime(
          normalizeDateForDisplay(
            value || row?.validTo || row?.startTo || row?.activationEnd
          ),
          true
        ) || 'N/A'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setTravelAlertId(row?.id)}
              disabled={travelAlertId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          <button
            title="Click to copy and create"
            onClick={() => handleDuplicate(row?.id)}
            className="btn btn-warning shadow btn-xs sharp me-1">
            <i className="fa-solid fa-copy"></i>
          </button>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Travel Alert"
        motherMenu="CMS"
        pageContent="Travel Alert"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {travelAlertId ? 'Update' : 'Create'} Travel Alert
                </h4>
              </div>
              <div className="card-body">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="form-validation">
                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Travel Alert Name"
                          inputName="name"
                          required
                        />
                      </div>
                      <div className="col-lg-9">
                        <TextInputController
                          control={control}
                          name="name"
                          max={200}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Note"
                          inputName="note"
                          required
                        />
                      </div>
                      <div className="col-lg-9">
                        <RichTextEditorController
                          control={control}
                          name="note"
                          minHeight={240}
                        />
                      </div>
                    </div>

                    <div className="row">
                      {/* position */}
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Position"
                              inputName="position"
                              required
                            />
                          </div>
                          <div className="col-lg-6">
                            <ReactSelectInputController
                              control={control}
                              name="position"
                              options={travelAlertPositionOptions}
                            />
                          </div>
                        </div>
                      </div>
                      {/* external link  */}
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="External Link"
                              inputName="externalLink"
                            />
                          </div>
                          <div className="col-lg-6">
                            <TextInputController
                              control={control}
                              name="externalLink"
                              placeholder="Enter External Link"
                              max={2000}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Web Image"
                              inputName="webImagePath"
                            />
                          </div>
                          <div className="col-lg-6">
                            <ImageInputController
                              control={control}
                              name="webImagePath"
                              recommendation="(Recommended size: Width 640px X Height: 146px)"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Mobile Image"
                              inputName="mobileImagePath"
                            />
                          </div>
                          <div className="col-lg-6">
                            <ImageInputController
                              control={control}
                              name="mobileImagePath"
                              recommendation="(Recommended size: Width 640px X Height: 340px)"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row">
                      {/* supplier */}
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Supplier"
                              inputName="supplier"
                              required={!isRouteWiseSearchResult}
                            />
                          </div>
                          <div className="col-lg-6">
                            <ReactSelectInputController
                              control={control}
                              name="supplier"
                              options={suppliers}
                            />
                          </div>
                        </div>
                      </div>
                      {/* airlines  */}
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Airline"
                              inputName="airline"
                              required={!isRouteWiseSearchResult}
                            />
                          </div>
                          <div className="col-lg-6">
                            <ReactSelectInputController
                              control={control}
                              name="airline"
                              options={airlines}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* trip-types */}
                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Trip Type"
                          inputName="tripTypes"
                          required
                        />
                      </div>
                      <div className="col-lg-9">
                        <ReactSelectInputController
                          control={control}
                          name="tripTypes"
                          options={tripTypeOptions}
                          isMulti
                        />
                      </div>
                    </div>

                    {/* stop-over */}
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Stopover"
                              inputName="stopover"
                            />
                          </div>
                          <div className="col-lg-6">
                            <ReactSelectInputController
                              control={control}
                              name="stopover"
                              options={stopoverOptions}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-3 d-flex align-items-start">
                        <CheckBoxInputController
                          control={control}
                          name="isAirportActive"
                          activeText="Origin Airport - Destination Airport"
                        />
                      </div>

                      <div className="col-lg-9">
                        <div className="row mb-1">
                          <div className="col-lg-1 col-form-label">
                            <label>From</label>
                          </div>
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="originAirport"
                              options={airports}
                              readOnly={!isAirportActive}
                            />
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-lg-1 col-form-label">
                            <label>To</label>
                          </div>
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="destinationAirports"
                              options={airports}
                              isMulti
                              readOnly={!isAirportActive}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-3 d-flex align-items-start">
                        <CheckBoxInputController
                          control={control}
                          name="isCityActive"
                          activeText="Origin City - Destination City"
                        />
                      </div>
                      <div className="col-lg-9">
                        <div className="row mb-1">
                          <div className="col-lg-1 col-form-label">
                            <label>From</label>
                          </div>
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="originCities"
                              options={cities}
                              readOnly={!isCityActive}
                            />
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-lg-1 col-form-label">
                            <label>To</label>
                          </div>
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="destinationCities"
                              options={cities}
                              isMulti
                              readOnly={!isCityActive}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-3 d-flex align-items-start">
                        <CheckBoxInputController
                          control={control}
                          name="isCountryActive"
                          activeText="Origin Country - Destination Country"
                        />
                      </div>
                      <div className="col-lg-9">
                        <div className="row mb-1">
                          <div className="col-lg-1 col-form-label">
                            <label>From</label>
                          </div>
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="originCountries"
                              options={countries}
                              readOnly={!isCountryActive}
                            />
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-lg-1 col-form-label">
                            <label>To</label>
                          </div>
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="destinationCountries"
                              options={countries}
                              isMulti
                              readOnly={!isCountryActive}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-3 d-flex align-items-start">
                        <CheckBoxInputController
                          readOnly={isRouteWiseSearchResult}
                          control={control}
                          name="isTransitAirportActive"
                          activeText="Transit Airport"
                        />
                      </div>
                      <div className="col-lg-9">
                        <div className="row mb-1">
                          <div className="col-lg-1 col-form-label" />
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="transitAirports"
                              options={airports}
                              isMulti
                              readOnly={
                                !isTransitAirportActive ||
                                isRouteWiseSearchResult
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-3 d-flex align-items-start">
                        <CheckBoxInputController
                          readOnly={isRouteWiseSearchResult}
                          control={control}
                          name="isTransitCountryActive"
                          activeText="Transit Country"
                        />
                      </div>
                      <div className="col-lg-9">
                        <div className="row mb-1">
                          <div className="col-lg-1 col-form-label" />
                          <div className="col-lg-11">
                            <ReactSelectInputController
                              control={control}
                              name="transitCountries"
                              options={countries}
                              isMulti
                              readOnly={
                                !isTransitCountryActive ||
                                isRouteWiseSearchResult
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <hr />

                    <div className="row">
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Valid From"
                              inputName="validFrom"
                              required
                            />
                          </div>
                          <div className="col-lg-6">
                            <DatePickerController
                              control={control}
                              name="validFrom"
                              min={minDate}
                            />
                          </div>
                        </div>

                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Valid To"
                              inputName="validTo"
                              required
                            />
                          </div>
                          <div className="col-lg-6">
                            <DatePickerController
                              control={control}
                              name="validTo"
                              min={minDate}
                            />
                          </div>
                        </div>

                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Activation Start"
                              inputName="activationStart"
                            />
                          </div>
                          <div className="col-lg-6">
                            <DatePickerController
                              control={control}
                              name="activationStart"
                              min={minDate}
                            />
                          </div>
                        </div>

                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Activation End"
                              inputName="activationEnd"
                            />
                          </div>
                          <div className="col-lg-6">
                            <DatePickerController
                              control={control}
                              name="activationEnd"
                              min={minDate}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Status"
                              inputName="isActive"
                            />
                          </div>
                          <div className="col-lg-6">
                            <SwitchInputController
                              control={control}
                              name="isActive"
                              activeText="Active"
                            />
                          </div>
                        </div>

                        <div className="form-group mb-3 row">
                          <div className="col-lg-4 d-flex align-items-start">
                            <FormInputLabel
                              label="Passport Issuing Country"
                              inputName="passportIssuingCountries"
                              required={!isRouteWiseSearchResult}
                            />
                          </div>
                          <div className="col-lg-6">
                            <ReactSelectInputController
                              isClearable
                              control={control}
                              name="passportIssuingCountries"
                              options={nationalityOptions}
                              isMulti
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <SimpleFormActions
                      isNoColumn
                      saveText="Add"
                      onFormReset={() => {
                        reset(defaultValues);
                        setTravelAlertId(null);
                      }}
                      onUpdateReset={() => singleTravelAlertRefetch()}
                      isUpdating={travelAlertId}
                      isLoading={addLoading || updateLoading}
                    />
                  </div>
                </form>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2 align-items-center">
                <h4 className="card-title">Travel Alert List</h4>
                <TableSearchBar placeholderText="Search by Name" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allTravelAlert}
                  columns={columns}
                  tableLoading={allTravelAlertLoading}
                />
                <TablePagination
                  totalPages={allTravelAlertResponse?.totalPages}
                  totalRecords={allTravelAlertResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default TravelAlert;
