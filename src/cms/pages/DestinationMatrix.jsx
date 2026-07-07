import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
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
import { DestinationRegionOptions } from '../constants/enumOptions';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const DestinationMatrix = () => {
  const inputFormRef = useRef(null);
  const [destinationMatrixId, setDestinationMatrixId] = useState(null);
  const [deletingDestinationMatrixId, setDeletingDestinationMatrixId] =
    useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    title: '',
    subtitle: '',
    destinationRegion: null,
    admAmount: null,
    cityIds: [],
    description: '',
    isActive: true
  };

  const schema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .required('Title is required')
      .max(200, 'Title should be less than 200 characters'),
    subtitle: yup
      .string()
      .trim()
      .nullable()
      .max(500, 'Subtitle should be less than 500 characters'),
    destinationRegion: yup
      .number()
      .transform((parsedValue, originalValue) =>
        originalValue === '' || isNaN(originalValue) ? null : parsedValue
      )
      .typeError('Destination Region is required')
      .required('Destination Region is required')
      .nullable(true),
    admAmount: validateNumber()
      .required('ADM Amount (USD) is required')
      .min(0, 'ADM Amount (USD) cannot be negative'),
    cityIds: yup
      .array()
      .of(
        yup.object().shape({
          id: yup.mixed().required(),
          name: yup.string().notRequired()
        })
      )
      .min(1, 'At least one city is required')
      .required('City is required'),
    description: yup
      .string()
      .trim()
      .nullable()
      .max(1000, 'Description should be less than 1000 characters'),
    isActive: yup.boolean().notRequired()
  });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam?.trim()) queryParams.append('Title', searchParam.trim());

    return queryParams.toString();
  };

  const {
    isLoading: allDestinationMatrixLoading,
    refetch,
    data: { data: allDestinationMatrixResponse = {} } = {}
  } = useQuery([`/api/DestinationMatrix/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allDestinationMatrix = normalizeListData(allDestinationMatrixResponse);

  const { data: { data: allCities = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCities'
  ]);

  const { handleSubmit, setValue, reset, setFocus, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues
  });

  const { refetch: singleDestinationMatrixRefetch } = useQuery(
    [`/api/DestinationMatrix/Get/${destinationMatrixId}`],
    {
      enabled: !!destinationMatrixId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setDestinationMatrixId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/DestinationMatrix/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/DestinationMatrix/Update',
    onSuccess: () => {
      reset(defaultValues);
      setDestinationMatrixId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/DestinationMatrix/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (destinationMatrixId === deletingDestinationMatrixId) {
        reset(defaultValues);
        setDestinationMatrixId(null);
      }
    },
    onSettled: () => {
      setDeletingDestinationMatrixId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      title: data?.title?.trim(),
      subtitle: data?.subtitle?.trim() || '',
      subTitle: data?.subtitle?.trim() || '',
      destinationRegion: Number(data?.destinationRegion),
      admAmount: Number(data?.admAmount),
      cityIds: (data?.cityIds || []).map((city) => city?.id),
      description: data?.description?.trim() || '',
      isActive: data?.isActive ?? true
    };

    if (destinationMatrixId) {
      updateMutate({ ...payload, id: destinationMatrixId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setDestinationMatrixId(data?.id);

    const cityIdList = Array.isArray(data?.cityIds)
      ? data?.cityIds
      : Array.isArray(data?.cities)
        ? data?.cities.map((item) => item?.id)
        : [];

    const mappedCities = cityIdList
      .map((cityId) => allCities.find((city) => city?.id === cityId))
      .filter(Boolean)
      .map((city) => ({ id: city?.id, name: city?.name }));

    setValue('title', data?.title || '');
    setValue('subtitle', data?.subtitle || data?.subTitle || '');
    setValue('destinationRegion', data?.destinationRegion ?? null);
    setValue('admAmount', data?.admAmount ?? data?.admAmountUsd ?? null);
    setValue('cityIds', mappedCities);
    setValue('description', data?.description || '');
    setValue('isActive', data?.isActive ?? true);

    setFocus('title');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingDestinationMatrixId(id);
      deleteMutate(id);
    }
  };

  const formInputs = [
    {
      name: 'title',
      label: 'Title',
      required: true
    },
    {
      name: 'subtitle',
      label: 'Subtitle'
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
      name: 'admAmount',
      label: 'ADM Amount (USD)',
      required: true,
      inputProps: {
        type: 'number',
        min: 0,
        step: '0.01'
      }
    },
    {
      name: 'cityIds',
      label: 'Cities',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCities,
        isMulti: true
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
      field: 'title',
      headerName: 'Title',
      renderCell: ({ value }) => value || 'N/A'
    },
    {
      field: 'subtitle',
      headerName: 'Subtitle',
      renderCell: ({ row }) => row?.subtitle || row?.subTitle || 'N/A'
    },
    {
      field: 'destinationRegion',
      headerName: 'Destination Region',
      renderCell: ({ value }) =>
        DestinationRegionOptions.find((item) => item.id === value)?.name ||
        'N/A'
    },
    {
      field: 'admAmount',
      headerName: 'ADM Amount (USD)',
      renderCell: ({ row }) =>
        row?.admAmount ?? row?.admAmountUsd ?? row?.amount ?? 'N/A'
    },
    {
      field: 'cityNames',
      headerName: 'Cities',
      renderCell: ({ row }) => {
        const names = row?.cityNames || row?.cities || row?.cityNameList;

        if (Array.isArray(names)) {
          const cityNames = names
            .map((city) => {
              if (typeof city === 'string') return city;
              return city?.cityName || city?.name || '';
            })
            .filter(Boolean);
          return cityNames.length > 0 ? cityNames.join(', ') : 'N/A';
        }

        return names || 'N/A';
      }
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => value || 'N/A'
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
              onClick={() => setDestinationMatrixId(row?.id)}
              disabled={destinationMatrixId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingDestinationMatrixId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  handleDelete(row?.id);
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
        activeMenu="Destination Matrix"
        motherMenu="CMS"
        pageContent="Destination Matrix"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {destinationMatrixId ? 'Update' : 'Create'} Destination Matrix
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

                    <div className="form-group mb-3 row col-xl-12">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Description"
                          inputName="description"
                        />
                      </div>
                      <div className="col-lg-10">
                        <RichTextEditorController
                          control={control}
                          name="description"
                          minHeight={240}
                        />
                      </div>
                    </div>

                    <SimpleFormActions
                      onFormReset={() => {
                        reset(defaultValues);
                        setDestinationMatrixId(null);
                      }}
                      onUpdateReset={() => singleDestinationMatrixRefetch()}
                      isUpdating={destinationMatrixId}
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
                <h4 className="card-title">Destination Matrix List</h4>
                <div className="d-flex flex-wrap gap-2 align-items-center justify-content-end">
                  <TableSearchBar placeholderText="Search by Title" />
                </div>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allDestinationMatrix}
                  columns={columns}
                  tableLoading={allDestinationMatrixLoading}
                />
                <TablePagination
                  totalPages={allDestinationMatrixResponse?.totalPages}
                  totalRecords={allDestinationMatrixResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default DestinationMatrix;

