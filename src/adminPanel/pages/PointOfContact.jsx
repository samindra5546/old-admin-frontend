import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { convertToTitleCase, scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const PointOfContact = () => {
  const [pointId, setPointId] = useState(null);
  const [categoryId, setCategoryId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const schema = yup.object({
    partnerName: yup
      .string()
      .trim()
      .required('Partner name is required')
      .max(200, 'Partner name should be less than 200 characters')
      .matches(
        /^[A-Za-z ]+$/,
        'Partner name should contain only letters and spaces'
      ),
    zone: yup
      .string()
      .trim()
      .required('Zone is required')
      .max(200, 'Zone should be less than 200 characters'),
    pocName: yup
      .string()
      .trim()
      .notRequired()
      .max(200, 'POC name should be less than 200 characters'),
    departmentHeadName: yup
      .string()
      .trim()
      .nullable()
      .max(200, 'Department Head Name should be less than 200 characters'),
    pocEmail: yup
      .string()
      .trim()
      .nullable()
      .max(200, 'POC Email should be less than 200 characters'),
    departmentHeadEmail: yup
      .string()
      .trim()
      .nullable()
      .max(200, 'Department Head Email should be less than 200 characters'),
    address: yup
      .string()
      .trim()
      .nullable()
      .max(500, 'Address should be less than 500 characters'),
    category: validateNumber().required('Choose a category'),
    pocPhone: yup
      .string()
      .trim()
      .nullable()
      .max(200, 'POC Phone should be less than 200 characters'),
    departmentHeadPhone: yup
      .string()
      .trim()
      .nullable()
      .max(200, 'Department Head Phone should be less than 200 characters')
  });

  const {
    isLoading: allDataLoading,
    refetch,
    data: allData
  } = useQuery(
    [
      `/api/PointOfContact/GetAll?PartnerName=${searchParam}${categoryId ? `&Category=${categoryId}` : ''}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const pointOfContactsData = allData?.data?.data || [];

  //getting platform types
  const { data: { data: categories = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPointOfContacts`],
    {
      cacheTime: 0,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  //getting Single Data
  const { refetch: singleRefetch } = useQuery(
    [`/api/PointOfContact/Get/${pointId}`],
    {
      enabled: !!pointId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setPointId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // create mutation
  const { mutate: addMutate, isLoading: addLoading } = useAdminPanelCreate({
    endpoint: '/api/PointOfContact/Add',
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  // update mutation
  const { mutate: updateMutate, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/PointOfContact/Update',
      onSuccess: () => {
        refetch();
        reset();
        setPointId('');
      }
    });

  const { mutate: deleteMutation } = useAdminPanelDelete({
    endpoint: '/api/PointOfContact/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    setPointId('');
    reset();
  };

  const { handleSubmit, setValue, setFocus, reset, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const setFormValues = (data) => {
    reset();
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const onSubmit = (data) => {
    const payload = {
      ...data,
      pocPhone: data?.pocPhone?.toString() || '',
      departmentHeadPhone: data?.departmentHeadPhone?.toString() || ''
    };

    if (pointId) {
      payload.id = pointId;
      updateMutate(payload);
    } else {
      addMutate(payload);
    }
  };

  const formInputs = [
    {
      name: 'category',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: categories
      }
    },
    {
      name: 'partnerName',
      required: true
    },
    {
      name: 'zone',
      required: true
    },
    {
      name: 'pocName',
      label: 'POC Name'
    },
    {
      name: 'pocEmail',
      label: 'POC Email'
    },
    {
      name: 'pocPhone',
      label: 'POC Phone',
      inputProps: {
        type: 'tel'
      }
    },
    {
      name: 'departmentHeadName'
    },
    {
      name: 'departmentHeadPhone',
      inputProps: {
        type: 'tel'
      }
    },
    {
      name: 'departmentHeadEmail'
    },
    {
      name: 'address',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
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
      field: 'categoryName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'partnerName'
    },
    {
      field: 'zone'
    },
    {
      field: 'pocName',
      headerName: 'POC Name'
    },
    {
      field: 'pocEmail',
      headerName: 'POC Email'
    },
    {
      field: 'pocPhone',
      headerName: 'POC Phone'
    },
    {
      field: 'departmentHeadName'
    },
    {
      field: 'departmentHeadPhone'
    },
    {
      field: 'departmentHeadEmail',
      headerName: 'Department Head Email'
    },
    {
      field: 'address'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={pointId === row?.id}
                onClick={() => setPointId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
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

  return (
    <div>
      <PageTitle
        activeMenu="Point of Contact"
        motherMenu="Contacts Management"
        pageContent="Point of Contact"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {pointId ? 'Update' : 'Create'} Point of Contact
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
                        reset();
                        setPointId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={pointId}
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
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Point of Contact List</h4>
                <div className="d-flex gap-2 align-items-center">
                  <div>
                    <select
                      className="form-select"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}>
                      <option value="">All Catgories</option>
                      {categories?.length ? (
                        categories.map(
                          ({ name = '', id = 0, hidden = false }) => (
                            <option value={id} key={id} hidden={hidden}>
                              {convertToTitleCase(name)}
                            </option>
                          )
                        )
                      ) : (
                        <option value="" disabled className="text-center">
                          No options available
                        </option>
                      )}
                    </select>
                  </div>
                  <TableSearchBar placeholderText="Enter Partner Name" />
                </div>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={pointOfContactsData}
                  tableLoading={allDataLoading}
                />

                <TablePagination
                  totalPages={allData?.data?.totalPages}
                  totalRecords={allData?.data?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </div>
  );
};

export default PointOfContact;
