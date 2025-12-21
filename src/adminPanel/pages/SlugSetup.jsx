import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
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
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const SlugSetup = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [slugSetupId, setSlugSetupId] = useState(null);

  //getting slugs data
  const {
    refetch,
    isLoading: slugsDataLoading,
    data: { data: slugsData = {} } = {}
  } = useQuery(
    [
      `/api/Slugs/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  // get flight types
  const { data: { data: flightTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  // Slugs validation schema
  const slugSetupSchema = yup
    .object()
    .shape({
      departureAirportId: yup
        .string()
        .typeError('Departure Airport is required')
        .required('Departure Airport Is Required')
        .test(
          'not-same-airport',
          'Departure Airport must be different from Arrival Airport',
          function (value, context) {
            return value !== context?.parent?.arrivalAirportId;
          }
        ),
      arrivalAirportId: yup
        .string()
        .typeError('Arrival Airport is required')
        .required('Arrival Airport Is Required')
        .test(
          'not-same-airport',
          'Arrival Airport must be different from Departure Airport',
          function (value, context) {
            return value !== context?.parent?.departureAirportId;
          }
        ),
      flightTypeId: validateNumber().required('Flight Type Is Required'),
      slugName: yup
        .string()
        .required('Slug is required')
        .min(3, 'Slug must be at least 3 characters')
        .max(60, 'Slug must be at most 60 characters')
        .matches(
          /^[a-zA-Z0-9-]+$/,
          'Only letters, numbers, and hyphens are allowed'
        ),
      isActive: yup.boolean().required('Status is required')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, watch, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(slugSetupSchema),
    defaultValues: {
      departureAirportId: null,
      arrivalAirportId: null,
      slugName: '',
      flightTypeId: null,
      isActive: true
    }
  });

  const selectedFlightTypeId = watch('flightTypeId');

  const handleAirportFlightTypeParams = () =>
    selectedFlightTypeId ? `flightType=${selectedFlightTypeId}` : '';

  const { data: { data: airports = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForAirportWithCities?${handleAirportFlightTypeParams()}`
    ],
    {
      enabled: !!selectedFlightTypeId
    }
  );

  const selectedDepartureAirportId = watch('departureAirportId');
  const selectedArrivalAirportId = watch('arrivalAirportId');

  const departureAirportInfo = useMemo(
    () => airports.find((a) => a.id === selectedDepartureAirportId),
    [airports, selectedDepartureAirportId]
  );

  const arrivalAirportInfo = useMemo(
    () => airports.find((a) => a.id === selectedArrivalAirportId),
    [airports, selectedArrivalAirportId]
  );

  const departureCity = departureAirportInfo?.city;
  const arrivalCity = arrivalAirportInfo?.city;

  useEffect(() => {
    if (departureCity && arrivalCity && !slugSetupId) {
      const slug = `${departureCity} to ${arrivalCity}`
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .trim()
        .replace(/\s+/g, '-');

      setValue('slugName', slug);
    }
  }, [departureCity, arrivalCity, setValue]);

  //getting single slugs data
  const { refetch: singleRefetch } = useQuery(
    [`/api/Slugs/Get/${slugSetupId}`],
    {
      enabled: !!slugSetupId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSlugSetupId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addSlugsMutation, isLoading: addSlugsLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Slugs/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateSlugsMutation, isLoading: updateSlugsLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Slugs/Update',
      isMultiPart: true,
      onSuccess: () => {
        setSlugSetupId(null);
        refetch();
        reset();
      }
    });

  // Slug Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/Slugs/Delete',
      onSuccess: () => {
        refetch();
      }
    });

  const deleteHandler = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutate(id);
    reset();
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'departureAirport',
      renderCell: ({ row }) =>
        '(' + row?.departureAirportCode + ')' + ' ' + row?.departureAirport
    },
    {
      field: 'arrivalAirport',
      renderCell: ({ row }) =>
        '(' + row?.arrivalAirportCode + ')' + ' ' + row?.arrivalAirport
    },
    {
      field: 'slugName'
    },
    {
      field: 'metaTitle',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'metaDescription',
      renderCell: ({ value }) => (
        <span title={value}>
          {value?.length > 20
            ? `${value?.slice(0, 20)}...`
            : !value
              ? 'N/A'
              : value}
        </span>
      )
    },
    {
      field: 'metaImageURL',
      headerName: 'Meta Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            src={value ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'100px'}
          />
        ) : (
          'N/A'
        )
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
              onClick={() => setSlugSetupId(row?.id)}
              disabled={slugSetupId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && slugSetupId === row?.id ? (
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

  const formSubmitHandler = (data) => {
    const payload = {
      ...data,
      metaImage: typeof data.metaImage === 'object' ? data.metaImage : null,
      isMetaImageDeleted: !data.metaImage
    };

    if (!slugSetupId) {
      addSlugsMutation({ ...payload });
    } else {
      updateSlugsMutation({
        id: slugSetupId,
        ...payload
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('departureAirportId', data?.departureAirportId);
    setValue('arrivalAirportId', data?.arrivalAirportId);
    setValue('slugName', data?.slugName?.replace(/\s+/g, '')?.toLowerCase());
    setValue('flightTypeId', data?.flightTypeId);
    setValue('isActive', data?.isActive);
    setValue('metaTitle', data?.metaTitle);
    setValue('metaDescription', data?.metaDescription);
    setValue('metaImage', data?.metaImageURL);

    setFocus('departureAirportId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 200
    });
  };

  const inputFields = [
    {
      name: 'slugName',
      required: true,
      inputProps: {
        placeholder: 'select airports to generate slug name',
        readOnly: !(departureCity && arrivalCity)
      }
    },
    {
      name: 'flightTypeId',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: flightTypes
      }
    },
    {
      name: 'departureAirportId',
      label: 'Departure Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: airports
      }
    },
    {
      name: 'arrivalAirportId',
      label: 'Arrival Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: airports
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Is Active',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    { name: 'metaTitle' },
    {
      name: 'metaDescription',
      controller: TextAreaInputController,
      inputProps: { rowNumber: 3 }
    },
    {
      name: 'metaImage',
      controller: ImageInputController,
      inputProps: {
        aspectRatio: 1.91 / 1,
        recommendation: `(Recommended size: Width: 1200px X Height: 630px)`
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Slugs" motherMenu="Route Wise Page" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={slugSetupId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {slugSetupId ? 'Update' : 'Create'} Slugs
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  {/* input form section */}
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(formSubmitHandler)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={addSlugsLoading || updateSlugsLoading}
                      onFormReset={() => {
                        reset();
                        setSlugSetupId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!slugSetupId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Slugs List</h4>
                <TableSearchBar placeholderText="Enter Slug" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={slugsData?.data}
                  tableLoading={slugsDataLoading}
                />

                <TablePagination
                  totalPages={slugsData?.totalPages}
                  totalRecords={slugsData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default SlugSetup;
