import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ClearableSelectFilter from '../../common/components/FilterComponents/ClearableSelectFilter';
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
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const booleanOptions = [
  { id: true, name: 'Yes' },
  { id: false, name: 'No' }
];

const stripHtml = (value = '') =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const SalesOutlet = () => {
  const inputFormRef = useRef(null);
  const [salesOutletId, setSalesOutletId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  // Filters state
  const [filterCountryId, setFilterCountryId] = useState(null);

  // Generate Query String
  const getQueryString = () => {
    let queryParams = new URLSearchParams();
    queryParams.append('PageNumber', page);
    queryParams.append('PageSize', size);
    if (searchParam) queryParams.append('Name', searchParam);
    if (filterCountryId) queryParams.append('CountryId', filterCountryId);
    return queryParams.toString();
  };

  const {
    isLoading: allSalesOutletLoading,
    refetch,
    data: { data: allSalesOutlet = {} } = {}
  } = useQuery([`/api/SalesOutlet/GetAll?${getQueryString()}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const sales_outlet_schema = yup.object().shape({
    name: yup
      .string()
      .trim()
      .required('Name is required')
      .max(200, 'Name should be less than 200 characters'),
    phone: yup.string().trim().required('Phone number is required'),
    email: yup
      .string()
      .email('Please enter a valid email')
      .required('Email is required'),
    address: yup
      .string()
      .required('Address is required')
      .test('non-empty-rich-text', 'Address is required', (value) =>
        Boolean(stripHtml(value || ''))
      ),
    businessHours: yup
      .string()
      .required('Business Hours is required')
      .test('non-empty-rich-text', 'Business Hours is required', (value) =>
        Boolean(stripHtml(value || ''))
      ),
    hotline: yup
      .string()
      .trim()
      .nullable()
      .test('numeric-hotline', 'Hotline must be a valid number', (value) => {
        if (!value) return true;
        return /^[0-9]+$/.test(value);
      }),
    countryId: validateNumber().required('Country is required'),
    cityId: validateNumber().required('City is required'),
    isComingSoon: yup.boolean().nullable(),
    isActive: yup.boolean().notRequired()
  });

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    setFocus,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(sales_outlet_schema),
    defaultValues: { isComingSoon: false, isActive: true }
  });

  const countryId = watch('countryId');

  // get all countries for Form & Filters
  const { data: { data: allCountries = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCountries'
  ]);

  // get all cities for Form dynamically based on Form's countryId
  const { data: { data: allCities = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForCities?countryId=${countryId}`],
    {
      enabled: !!countryId
    }
  );

  // Getting Single Data for Edit
  const { refetch: salesOutletRefetch } = useQuery(
    [`/api/SalesOutlet/Get/${salesOutletId}`],
    {
      enabled: !!salesOutletId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setSalesOutletId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  useEffect(() => {
    // We only reset cityId if we changed countryId from the UI and not during initial bind
    if (salesOutletId && countryId) {
      // Allow custom validation if needed
    }
  }, [countryId, salesOutletId]);

  // Create mutation
  const { mutate: addMutate, isLoading: addLoading } = useCmsCreate({
    endpoint: '/api/SalesOutlet/Add',
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  // Update mutation
  const { mutate: updateMutate, isLoading: updateLoading } = useCmsUpdate({
    endpoint: '/api/SalesOutlet/Update',
    onSuccess: () => {
      reset();
      setSalesOutletId(null);
      refetch();
    }
  });

  // Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/SalesOutlet/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      if (salesOutletId) {
        setSalesOutletId(null);
        reset();
      }
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    const payload = Object.fromEntries(
      Object.entries(data).filter(
        ([key]) => key !== 'branchType' && key !== 'displayBy'
      )
    );

    if (salesOutletId) {
      payload.id = salesOutletId;
      updateMutate(payload);
    } else {
      addMutate(payload);
    }
  };

  const setFormValue = (data) => {
    setSalesOutletId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('phone', data.phone);
    setValue('email', data.email);
    setValue('address', data.address);
    setValue('businessHours', data.businessHours);
    setValue('hotline', data.hotline);
    setValue('countryId', data.countryId);

    // Slight delay or immediate based on dependencies
    setTimeout(() => {
      setValue('cityId', data.cityId);
    }, 100);

    setValue('isComingSoon', data.isComingSoon);
    setValue('isActive', data?.isActive ?? true);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 200
    });
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Outlet Name',
      required: true
    },
    {
      name: 'phone',
      label: 'Phone',
      required: true
    },
    {
      name: 'email',
      label: 'Email',
      required: true
    },
    {
      name: 'hotline',
      label: 'Hotline',
      required: false,
      inputProps: {
        type: 'number'
      }
    },

    {
      name: 'countryId',
      required: true,
      label: 'Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: allCountries,
        onChange: () => {
          setValue('cityId', null);
        }
      }
    },
    {
      name: 'cityId',
      required: true,
      label: 'City',
      hidden: !countryId,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCities
      }
    },
    {
      name: 'isComingSoon',
      label: 'Is Coming Soon',
      required: false,
      controller: ReactSelectInputController,
      inputProps: {
        options: booleanOptions
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      required: false,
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
      field: 'name',
      headerName: 'Outlet Name'
    },
    {
      field: 'phone',
      headerName: 'Phone'
    },
    {
      field: 'email',
      headerName: 'Email'
    },
    {
      field: 'isComingSoon',
      headerName: 'Coming Soon',
      renderCell: ({ value }) => (value ? 'Yes' : 'No')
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
              onClick={() => {
                setSalesOutletId(row?.id);
              }}
              disabled={salesOutletId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && salesOutletId === row?.id ? (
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
        activeMenu="Sales Outlet"
        motherMenu="CMS"
        pageContent="Sales Outlet"
      />

      <div className="row">
        {/* Form View Section */}
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {salesOutletId ? 'Update' : 'Create'} Sales Outlet
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs.filter((fi) => !fi.hidden)}
                    />

                    <div className="form-group mb-3 row col-xl-12">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Address"
                          inputName="address"
                          required
                        />
                      </div>
                      <div className="col-lg-10">
                        <RichTextEditorController
                          control={control}
                          name="address"
                          minHeight={240}
                        />
                      </div>
                    </div>

                    <div className="form-group mb-3 row col-xl-12">
                      <div className="col-lg-2 d-flex align-items-start">
                        <FormInputLabel
                          label="Business Hours"
                          inputName="businessHours"
                          required
                        />
                      </div>
                      <div className="col-lg-10">
                        <RichTextEditorController
                          control={control}
                          name="businessHours"
                          minHeight={240}
                        />
                      </div>
                    </div>

                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setSalesOutletId(null);
                      }}
                      onUpdateReset={() => salesOutletRefetch()}
                      isUpdating={salesOutletId}
                      isLoading={addLoading || updateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        {/* List View Section */}
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2 align-items-center">
                <h4 className="card-title">Sales Outlet List</h4>
                <div className="d-flex gap-2 align-items-center flex-wrap">
                  <ClearableSelectFilter
                    options={allCountries}
                    value={filterCountryId}
                    placeholder="Country"
                    onChange={setFilterCountryId}
                  />
                  <TableSearchBar placeholderText="Search by Outlet Name" />
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  data={allSalesOutlet?.data}
                  columns={columns}
                  tableLoading={allSalesOutletLoading}
                />
                <TablePagination
                  totalPages={allSalesOutlet?.totalPages}
                  totalRecords={allSalesOutlet?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default SalesOutlet;
