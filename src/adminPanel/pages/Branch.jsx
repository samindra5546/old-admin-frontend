import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateEmail } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Branch = () => {
  const [branchId, setBranchId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [orgId, setOrgId] = useState('');

  //getting branch data
  const {
    isLoading: allBranchLoading,
    refetch,
    data: { data: allBranch } = {}
  } = useQuery(
    [
      `/api/Branch/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //get by id Data
  const { data: { data: singleBranch } = {} } = useQuery(
    [`/api/Branch/Get/${branchId}`],

    {
      enabled: !!branchId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setBranchId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //getting Organization
  const { data: { data: organiazation = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onError: (error) => {
        toast.error(error.response.data.message);
      }
    }
  );
  //getting currency
  const { data: { data: currency = [] } = {} } = useQuery([
    `/api/CommonDropdown/GetDropdownForCurrency`
  ]);
  //getting company
  const { data: { data: company = [] } = {} } = useQuery(
    [`/api/Company/DropdownForCompaniesByOrganizationId/${orgId}`, orgId],
    {
      enabled: !!orgId,
      onSuccess: () => {
        setTimeout(() => {
          if (singleBranch?.companyId) {
            setValue('companyId', `${singleBranch?.companyId}`);
          }
        }, 0);
      }
    }
  );

  //branch create validation schema
  const branch_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Branch name is required')
        .max(200, 'Branch name can not be more than 200 characters'),
      shortName: yup
        .string()
        .trim()
        .required('Branch short name is required')
        .max(200, 'Branch short name can not be more than 200 characters'),
      companyId: yup
        .number()
        .typeError('Choose a company')
        .required('Choose a company'),
      organizationId: yup
        .number()
        .typeError('Choose a Organization')
        .required('Choose a Organization'),
      currencyInformationId: yup
        .number()
        .typeError('Choose a currency')
        .required('Choose a currency'),
      email: validateEmail()
        .required('Email is required')
        .max(200, 'Email can not be more than 200 characters'),
      notificationEmail: validateEmail().max(
        200,
        'Email can not be more than 200 characters'
      ),
      branchCode: yup
        .string()
        .trim()
        .max(3, 'Branch code can not be more than 3 characters')
        .min(3, 'Branch code can not be less than 3 characters'),
      contactnumber: yup
        .string()
        .trim()
        .max(20, 'Contact number can not be more than 20 characters'),
      facebookUrl: yup
        .string()
        .trim()
        .max(200, 'Facebook url can not be more than 200 characters')
        .url('Enter currect url!'),
      instagramUrl: yup
        .string()
        .trim()
        .max(200, 'Instagram url can not be more than 200 characters')
        .url('Enter currect url!'),
      youTubeUrl: yup
        .string()
        .trim()
        .max(200, 'Youtube url can not be more than 200 characters')
        .url('Enter currect url!'),
      address: yup
        .string()
        .max(2000, 'Address can not be more than 2000 characters')
    })
    .required();

  // ADD mutation
  const { mutate: branchAddMutate, isLoading: branchLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Branch/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // PUT mutation
  const { mutate: branchUpdateMutate, isLoading: branchUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Branch/Update',

      onSuccess: () => {
        refetch();
        reset();
        setBranchId('');
      }
    });

  const handleFormReset = () => {
    setBranchId(null);
    reset();
  };

  // Module submit form
  const { handleSubmit, setValue, setFocus, reset, control, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(branch_schema)
  });

  const onSubmit = (data) => {
    if (branchId) {
      data['id'] = branchId;
      branchUpdateMutate(data);
    } else {
      branchAddMutate(data);
    }
  };

  // form input define
  const formInputs = [
    {
      name: 'name',
      label: 'Branch Name',
      required: true,
      inputProps: {
        placeholder: 'Enter Branch Name'
      }
    },
    {
      name: 'shortName',
      required: true
    },
    {
      name: 'organizationId',
      label: 'Organization Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: organiazation
      }
    },
    {
      name: 'facebookUrl',
      label: 'Facebook',
      type: 'url'
    },
    {
      name: 'companyId',
      label: 'Company Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: company
      }
    },
    {
      name: 'instagramUrl',
      label: 'Instagram'
    },
    {
      name: 'email',
      required: true,
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'youTubeUrl',
      label: 'Youtube'
    },
    {
      name: 'branchCode',
      required: true
    },
    {
      name: 'notificationEmail'
    },
    {
      name: 'currencyInformationId',
      label: 'Currency',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: currency
      }
    },
    {
      name: 'contactnumber',
      label: 'Contact Number',
      inputProps: {
        placeholder: 'Enter Contact Number'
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
      name: 'address',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  // form value set
  const setFormValues = (data) => {
    setOrgId(data?.organizationId);
    reset();

    formInputs.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const { mutate: branchDeleteMutate, isLoading: branchDeleteLoading } =
    useAdminPanelDelete({
      endpoint: `/api/Branch/Delete`,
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
          branchDeleteMutate(id);
        }
      });
    }
  };

  // table columns define
  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Branch Name'
    },
    {
      field: 'branchCode',
      headerName: 'Branch Code'
    },
    {
      field: 'shortName',
      headerName: 'Short Name'
    },
    {
      field: 'currency',
      headerName: 'Currency'
    },
    {
      field: 'companyName',
      headerName: 'Company Name'
    },
    {
      field: 'organizationName',
      headerName: 'Organization Name'
    },
    {
      field: 'email'
    },
    {
      field: 'notificationEmail',
      headerName: 'Notification Email'
    },
    {
      field: 'contactnumber',
      headerName: 'Contact Number'
    },
    {
      field: 'facebookUrl',
      headerName: 'Facebook',
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to facebook<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'instagramUrl',
      headerName: 'Instagram',
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to instagram<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'youTubeUrl',
      headerName: 'Youtube',
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to youTube<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'address',
      headerName: 'Address',
      renderCell: ({ value }) => {
        return value ? (
          <p className="m-0">{value.slice(0, 10) + '...'}</p>
        ) : (
          <span>N/A</span>
        );
      }
    },

    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ row }) => {
        return row.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        );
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
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Edit"
              disabled={branchId === row?.id || row?.branchCode === '000'}
              onClick={() => setBranchId(row?.id)}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            <button
              className="btn btn-danger shadow btn-xs sharp me-1"
              title="Delete"
              disabled={branchDeleteLoading || row?.branchCode === '000'}
              onClick={() => deleteHandler(row?.id)}>
              <i className="fa fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // get organiazation id for getting company
  const organiazationId = watch('organizationId');

  useEffect(() => {
    setOrgId(organiazationId);
  }, [organiazationId]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Branch"
        motherMenu="Configuration"
        pageContent="Branch"
      />

      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={branchId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {branchId ? 'Update' : 'Create'} Branch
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
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleBranch)}
                      isUpdating={branchId}
                      isLoading={branchLoading || branchUpdateLoading}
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
                <h4 className="card-title">Branches List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <CustomTable
                  columns={tableColumns}
                  data={allBranch?.data}
                  tableLoading={allBranchLoading}
                />

                <TablePagination
                  totalPages={allBranch?.totalPages}
                  totalRecords={allBranch?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default Branch;
