import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ClearableSelectFilter from '../../common/components/FilterComponents/ClearableSelectFilter';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { formatDatewithMonth } from '../../utilities/dateFormatter';
import { validateNumber } from '../../utilities/validationUtils';
import {
  DestinationRegionOptions,
  TripTypeOptions
} from '../constants/enumOptions';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const IMAGE_MAX_SIZE = 2 * 1024 * 1024;
const IMAGE_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'image/webp'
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

const tripOfferBaseSchema = yup.object().shape({
  tripType: validateNumber().required('Trip Type is required'),
  cityId: validateNumber().required('City is required'),
  destinationRegion: validateNumber().required('Destination Region is required'),
  dateFrom: yup.string().trim().required('Date From is required'),
  dateTo: yup
    .string()
    .trim()
    .required('Date To is required')
    .test(
      'date-range',
      'Date To must be greater than or equal to Date From',
      function (value) {
        const dateFrom = this.parent?.dateFrom;
        if (!dateFrom || !value) return true;
        return new Date(value) >= new Date(dateFrom);
      }
    ),
  startsAmount: validateNumber()
    .required('Starts From (BDT) is required')
    .min(0, 'Starts From (BDT) cannot be negative'),
  isActive: yup.boolean().notRequired()
});

const tripOfferCreateSchema = tripOfferBaseSchema.shape({
  webImagePath: yup.lazy((value) => {
    if (typeof value === 'object') {
      return yup
        .mixed()
        .required('Web Image is required')
        .test(
          'fileFormat',
          'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
          isValidImageType
        )
        .test('fileSize', 'Maximum file size 2MB', (file) => {
          return !file || file?.size <= IMAGE_MAX_SIZE;
        });
    }

    return yup.string().trim().required('Web Image is required');
  }),
  mobileImagePath: yup.lazy((value) => {
    if (typeof value === 'object') {
      return yup
        .mixed()
        .required('Mobile Image is required')
        .test(
          'fileFormat',
          'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
          isValidImageType
        )
        .test('fileSize', 'Maximum file size 2MB', (file) => {
          return !file || file?.size <= IMAGE_MAX_SIZE;
        });
    }

    return yup.string().trim().required('Mobile Image is required');
  })
});

const tripOfferUpdateSchema = tripOfferBaseSchema.shape({
  webImagePath: yup.lazy((value) => {
    if (typeof value === 'object') {
      return yup
        .mixed()
        .required('Web Image is required')
        .test(
          'fileFormat',
          'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
          isValidImageType
        )
        .test('fileSize', 'Maximum file size 2MB', (file) => {
          return !file || file?.size <= IMAGE_MAX_SIZE;
        });
    }

    return yup.string().trim().required('Web Image is required');
  }),
  mobileImagePath: yup.lazy((value) => {
    if (typeof value === 'object') {
      return yup
        .mixed()
        .required('Mobile Image is required')
        .test(
          'fileFormat',
          'Only valid image formats (JPG, PNG, SVG, WebP) are allowed',
          isValidImageType
        )
        .test('fileSize', 'Maximum file size 2MB', (file) => {
          return !file || file?.size <= IMAGE_MAX_SIZE;
        });
    }

    return yup.string().trim().required('Mobile Image is required');
  })
});

const TripOffer = () => {
  const inputFormRef = useRef(null);
  const [tripOfferId, setTripOfferId] = useState(null);
  const [deletingTripOfferId, setDeletingTripOfferId] = useState(null);
  const [filterTripType, setFilterTripType] = useState(null);
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (filterTripType) queryParams.append('TripType', filterTripType);

    return queryParams.toString();
  };

  const {
    isLoading: allTripOfferLoading,
    refetch,
    data: { data: allTripOfferResponse = {} } = {}
  } = useQuery([`/api/TripOffer/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allTripOffer = normalizeListData(allTripOfferResponse);
  const { data: { data: allCities = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCities'
  ]);

  const { refetch: tripOfferRefetch } = useQuery(
    [`/api/TripOffer/Get/${tripOfferId}`],
    {
      enabled: !!tripOfferId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setTripOfferId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/TripOffer/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/TripOffer/Update',
    isMultiPart: true,
    onSuccess: () => {
      reset(defaultValues);
      setTripOfferId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/TripOffer/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (tripOfferId === deletingTripOfferId) {
        reset(defaultValues);
        setTripOfferId(null);
      }
    },
    onSettled: () => {
      setDeletingTripOfferId(null);
    }
  });

  const defaultValues = {
    tripType: null,
    dateFrom: null,
    dateTo: null,
    startsAmount: null,
    cityId: null,
    destinationRegion: null,
    webImagePath: undefined,
    mobileImagePath: undefined,
    isActive: true
  };

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      tripOfferId ? tripOfferUpdateSchema : tripOfferCreateSchema
    ),
    defaultValues
  });

  const setFormValue = (data) => {
    setTripOfferId(data?.id);
    setValue('tripType', data?.tripType ?? null);
    setValue('dateFrom', data?.dateFrom || null);
    setValue('dateTo', data?.dateTo || null);
    setValue('startsAmount', data?.startsAmount ?? null);
    setValue('cityId', data?.cityId ?? null);
    setValue('destinationRegion', data?.destinationRegion ?? null);
    setValue('webImagePath', data?.imageUrlForWeb || data?.webImagePath);
    setValue(
      'mobileImagePath',
      data?.imageUrlForMobile || data?.mobileImagePath
    );
    setValue('isActive', data?.isActive ?? true);

    setFocus('tripType');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const onSubmit = (data) => {
    const normalizeImagePath = (value) => {
      if (typeof value !== 'string') return value;

      const trimmedValue = value.trim();
      if (!trimmedValue) return null;

      try {
        const parsedUrl = new URL(trimmedValue);
        return parsedUrl.pathname.replace(/^\/+/, '');
      } catch {
        return trimmedValue;
      }
    };

    const getImagePayloadValue = (value) => {
      if (typeof value === 'object') return value;
      if (typeof value === 'string' && value.trim()) {
        return normalizeImagePath(value);
      }
      return null;
    };

    const payload = {
      tripType: data?.tripType,
      dateFrom: data?.dateFrom,
      dateTo: data?.dateTo,
      startsAmount: Number(data?.startsAmount),
      cityId: data?.cityId,
      destinationRegion: data?.destinationRegion,
      webImagePath: getImagePayloadValue(data?.webImagePath),
      mobileImagePath: getImagePayloadValue(data?.mobileImagePath),
      isActive: data?.isActive ?? true
    };

    if (tripOfferId) {
      updateMutate({ ...payload, id: tripOfferId });
      return;
    }

    addMutate(payload);
  };

  const deleteHandler = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingTripOfferId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'tripType',
      label: 'Trip Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: TripTypeOptions
      }
    },
    {
      name: 'cityId',
      label: 'City',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCities
      }
    },
    {
      name: 'destinationRegion',
      label: 'Destination Region',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: DestinationRegionOptions
      }
    },
    {
      name: 'dateFrom',
      label: 'Date From',
      required: true,
      controller: DatePickerController,
      inputProps: {
        dateOnly: true
      }
    },
    {
      name: 'dateTo',
      label: 'Date To',
      required: true,
      controller: DatePickerController,
      inputProps: {
        dateOnly: true
      }
    },
    {
      name: 'startsAmount',
      label: 'Starts From (BDT)',
      required: true,
      inputProps: {
        type: 'number',
        min: 0
      }
    },
    {
      name: 'webImagePath',
      label: 'Web Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation:
          'Allowed format: JPG, PNG, SVG, WebP | Max size: 2MB | Ratio: 6:5'
      }
    },
    {
      name: 'mobileImagePath',
      label: 'Mobile Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation:
          'Allowed format: JPG, PNG, SVG, WebP | Max size: 2MB | Ratio: 6:5'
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

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'tripType',
      headerName: 'Trip Type',
      renderCell: ({ value }) =>
        TripTypeOptions.find((type) => type.id === value)?.name || 'N/A'
    },
    {
      field: 'cityName',
      headerName: 'City',
      renderCell: ({ row, value }) => value || row?.city || 'N/A'
    },
    {
      field: 'destinationRegion',
      headerName: 'Destination Region',
      renderCell: ({ value }) =>
        DestinationRegionOptions.find((region) => region.id === value)?.name ||
        'N/A'
    },
    {
      field: 'dateRange',
      headerName: 'Date Range',
      renderCell: ({ row }) =>
        `${formatDatewithMonth(row?.dateFrom) || 'N/A'} to ${formatDatewithMonth(row?.dateTo) || 'N/A'}`
    },
    {
      field: 'startsAmount',
      headerName: 'Starts From',
      renderCell: ({ value }) => (value || value === 0 ? `BDT ${value}` : 'N/A')
    },
    {
      field: 'imageUrlForWeb',
      headerName: 'Web Image',
      renderCell: ({ row }) => {
        const imageSource = row?.imageUrlForWeb || row?.webImagePath;

        return imageSource ? (
          <img
            src={imageSource}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'imageUrlForMobile',
      headerName: 'Mobile Image',
      renderCell: ({ row }) => {
        const imageSource = row?.imageUrlForMobile || row?.mobileImagePath;

        return imageSource ? (
          <img
            src={imageSource}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setTripOfferId(row?.id)}
              disabled={tripOfferId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingTripOfferId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Trip Offer"
        motherMenu="CMS"
        pageContent="Trip Offer"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {tripOfferId ? 'Update' : 'Create'} Trip Offer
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

                    <SimpleFormActions
                      onFormReset={() => {
                        reset(defaultValues);
                        setTripOfferId(null);
                      }}
                      onUpdateReset={() => tripOfferRefetch()}
                      isUpdating={tripOfferId}
                      isLoading={addLoading || updateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2 align-items-center">
                <h4 className="card-title">Trip Offer List</h4>
                <ClearableSelectFilter
                  options={TripTypeOptions}
                  value={filterTripType}
                  placeholder="Filter by Trip Type"
                  onChange={setFilterTripType}
                />
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  data={allTripOffer}
                  columns={columns}
                  tableLoading={allTripOfferLoading}
                />
                <TablePagination
                  totalPages={allTripOfferResponse?.totalPages}
                  totalRecords={allTripOfferResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default TripOffer;

