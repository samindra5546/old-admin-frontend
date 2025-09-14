import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateEmail } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Company = () => {
  const [companyId, setCompanyId] = useState('');
  const inputFormRef = useRef(null);

  // getting company data
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const CompanyImageWidth = ImageConfiguration?.CompanyImageWidth;
  const CompanyImageWidthHeight = ImageConfiguration?.CompanyImageWidthHeight;

  const {
    isLoading: allCompaniesLoading,
    refetch,
    data: { data: allcompanies } = {}
  } = useQuery(
    [
      `/api/Company/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting organizations
  const { data: { data: organizations = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // getting single company data
  const { data: { data: singleCompanyData } = {} } = useQuery(
    [`/api/Company/Get/${companyId}`],
    {
      enabled: !!companyId,
      cacheTime: 0,
      onSuccess: ({ data: response }) => {
        updateFormData(response);
      },
      onError: (response) => {
        setCompanyId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //company create schema
  const company_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Company name is required')
        .max(200, 'Company name should be less than 200 characters'),
      registrationNumber: yup
        .string()
        .trim()
        .notRequired()
        .max(200, 'Registration Number should be less than 200 characters'),
      email: validateEmail()
        .required('Email is required')
        .max(100, 'Email should be less than 100 characters'),
      phone: yup
        .string()
        .required('Phone number can not be empty')
        .max(20, 'Phone number should be less than 20 characters'),
      organizationId: yup
        .number()
        .typeError('Choose a organization')
        .required('Choose a organization'),
      addressFirstLine: yup
        .string()
        .required('Address one is required')
        .max(200, 'Address one should be less than 200 characters'),
      addressSecondLine: yup
        .string()
        .required('Address two is required')
        .max(200, 'Address two should be less than 200 characters'),
      websiteAddress: yup.string().trim().notRequired(),
      logo: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Logo is required');
        } else {
          return yup.string().required('Logo is required');
        }
      })
    })
    .required();

  // company create mutation
  const { mutate: companyAddMutate, isLoading: companyLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Company/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // company update mutation
  const { mutate: companyUpdateMutate, isLoading: compnayUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Company/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setCompanyId('');
      }
    });

  const formInputs = [
    {
      name: 'name',
      label: 'Company Name',
      required: true
    },
    {
      name: 'organizationId',
      label: 'Organization Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: organizations
      }
    },
    {
      name: 'registrationNumber'
    },
    {
      name: 'phone',
      required: true,
      inputProps: {
        type: 'tel'
      }
    },
    {
      name: 'email',
      required: true
    },
    {
      name: 'websiteAddress'
    },
    {
      name: 'addressFirstLine',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'addressSecondLine',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'logo',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${CompanyImageWidth}px X Height: ${CompanyImageWidthHeight}px)`,
        width: CompanyImageWidth,
        height: CompanyImageWidthHeight,
        aspectRatio: CompanyImageWidth / CompanyImageWidthHeight
      }
    }
  ];

  const handleFormReset = () => {
    setCompanyId(null);
    reset();
  };

  // company submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(company_schema)
  });

  // on submit
  const onSubmit = (data) => {
    const payload = {
      ...data,
      logo: typeof data.logo === 'object' ? data.logo : null
    };

    if (companyId) {
      payload['id'] = companyId;
      companyUpdateMutate(payload);
    } else {
      companyAddMutate(payload);
    }
  };

  // company update handler
  const updateFormData = (data) => {
    setCompanyId(data?.id);
    reset();

    formInputs.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setValue('logo', data?.logoUrl);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  // compnay Delete mutation
  const { mutate: companyDeleteMutate, isLoading: companyDeleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/Company/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
      }
    });

  // delete handler
  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCompanyId(id);
          companyDeleteMutate(id);
        }
      });
    }
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'organizationName'
    },
    {
      field: 'name',
      headerName: 'Company Name'
    },
    {
      field: 'registrationNumber'
    },
    {
      field: 'phone'
    },
    {
      field: 'email'
    },
    {
      headerName: 'Logo',
      renderCell: ({ row }) => {
        return (
          <img
            src={row?.logoUrl ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        );
      }
    },
    {
      field: 'addressFirstLine',
      headerName: 'Address 1'
    },
    {
      field: 'addressSecondLine',
      headerName: 'Address 2'
    },
    {
      field: 'websiteAddress'
    },
    {
      field: 'Actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                onClick={() => {
                  setCompanyId(row?.id);
                }}
                title="Edit"
                disabled={row?.id === companyId}
                className="btn btn-primary shadow btn-xs sharp me-1">
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
              {companyDeleteLoading && companyId === row?.id ? (
                <Loader companyDeleteLoading />
              ) : (
                <button
                  className="btn btn-danger shadow btn-xs sharp"
                  onClick={() => {
                    deleteHandler(row?.id);
                  }}
                  title="Delete">
                  <i className="fa fa-trash"></i>
                </button>
              )}
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Company"
        motherMenu="Configuration"
        pageContent="Company"
      />

      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={!!companyId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {companyId ? 'Update' : 'Create'} Company
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    id="company-form"
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />
                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => updateFormData(singleCompanyData)}
                      isUpdating={!!companyId}
                      isLoading={companyLoading || compnayUpdateLoading}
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
                <h4 className="card-title">Companies List</h4>
                <TableSearchBar placeholderText={'Enter Compnay Name'} />
              </div>
              <div className="card-body">
                <CustomTable
                  columns={tableColumns}
                  data={allcompanies?.data}
                  tableLoading={allCompaniesLoading}
                />

                <TablePagination
                  totalPages={allcompanies?.totalPages}
                  totalRecords={allcompanies?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default Company;
