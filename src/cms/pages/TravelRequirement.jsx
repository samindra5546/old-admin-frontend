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
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const normalizeListData = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

const stripHtml = (value = '') =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const travelRequirementSchema = yup.object().shape({
  cityId: validateNumber().required('City is required'),
  description: yup
    .string()
    .required('Description is required')
    .test('non-empty-rich-text', 'Description is required', (value) =>
      Boolean(stripHtml(value || ''))
    ),
  isActive: yup.boolean().notRequired()
});

const TravelRequirement = () => {
  const inputFormRef = useRef(null);
  const [travelRequirementId, setTravelRequirementId] = useState(null);
  const [deletingTravelRequirementId, setDeletingTravelRequirementId] =
    useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    cityId: null,
    description: '',
    isActive: true
  };

  const { handleSubmit, setValue, reset, setFocus, control, clearErrors } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(travelRequirementSchema),
      defaultValues
    });

  const getQueryString = () => {
    const queryParams = new URLSearchParams();

    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam?.trim()) queryParams.append('CityName', searchParam.trim());

    return queryParams.toString();
  };

  const {
    isLoading: allTravelRequirementLoading,
    refetch,
    data: { data: allTravelRequirementResponse = {} } = {}
  } = useQuery([`/api/TravelRequirement/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allTravelRequirement = normalizeListData(allTravelRequirementResponse);

  const { data: { data: allCities = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCities'
  ]);

  const { refetch: singleTravelRequirementRefetch } = useQuery(
    [`/api/TravelRequirement/Get/${travelRequirementId}`],
    {
      enabled: !!travelRequirementId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setTravelRequirementId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/TravelRequirement/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/TravelRequirement/Update',
    onSuccess: () => {
      reset(defaultValues);
      setTravelRequirementId(null);
      refetch();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/TravelRequirement/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (travelRequirementId === deletingTravelRequirementId) {
        reset(defaultValues);
        setTravelRequirementId(null);
      }
    },
    onSettled: () => {
      setDeletingTravelRequirementId(null);
    }
  });

  const onSubmit = (data) => {
    const payload = {
      cityId: Number(data?.cityId),
      description: data?.description?.trim(),
      isActive: data?.isActive ?? true
    };

    if (travelRequirementId) {
      updateMutate({ ...payload, id: travelRequirementId });
      return;
    }

    addMutate(payload);
  };

  const setFormValue = (data = {}) => {
    setTravelRequirementId(data?.id);
    clearErrors();

    setValue('cityId', data?.cityId || data?.city?.id || null);
    setValue('description', data?.description || '');
    setValue('isActive', data?.isActive ?? true);

    setFocus('cityId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 120
    });
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingTravelRequirementId(id);
      deleteMutate(id);
    }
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
      field: 'cityName',
      headerName: 'City Name',
      renderCell: ({ row, value }) => value || row?.city?.name || 'N/A'
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => {
        const descriptionText = stripHtml(value || '');
        return descriptionText
          ? descriptionText.length > 120
            ? `${descriptionText.slice(0, 120)}...`
            : descriptionText
          : 'N/A';
      }
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setTravelRequirementId(row?.id)}
              disabled={travelRequirementId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingTravelRequirementId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => handleDelete(row?.id)}>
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
        activeMenu="Travel Requirement"
        motherMenu="CMS"
        pageContent="Travel Requirement"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {travelRequirementId ? 'Update' : 'Create'} City
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="City"
                          inputName="cityId"
                          required
                        />
                      </div>
                      <div className="col-lg-9">
                        <ReactSelectInputController
                          control={control}
                          name="cityId"
                          options={allCities}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Description"
                          inputName="description"
                          required
                        />
                      </div>
                      <div className="col-lg-9">
                        <RichTextEditorController
                          control={control}
                          name="description"
                          minHeight={280}
                        />
                      </div>
                    </div>

                    <SimpleFormActions
                      isNoColumn
                      onFormReset={() => {
                        reset(defaultValues);
                        setTravelRequirementId(null);
                      }}
                      onUpdateReset={() => singleTravelRequirementRefetch()}
                      isUpdating={travelRequirementId}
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
                <h4 className="card-title">City List</h4>
                <TableSearchBar placeholderText="Enter city name" />
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  data={allTravelRequirement}
                  columns={columns}
                  tableLoading={allTravelRequirementLoading}
                />
                <TablePagination
                  totalPages={allTravelRequirementResponse?.totalPages}
                  totalRecords={allTravelRequirementResponse?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default TravelRequirement;

