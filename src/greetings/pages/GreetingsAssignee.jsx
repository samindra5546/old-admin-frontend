import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { MeetAndGreetComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import useGreetingsCreate from '../hooks/useGreetingsCreate';
import useGreetingsDelete from '../hooks/useGreetingsDelete';
import useGreetingsUpdate from '../hooks/useGreetingsUpdate';

const GreetingsAssignee = () => {
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const [greetingId, setGreetingId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Greetings Forms
  const assigneeSchema = yup
    .object()
    .shape({
      assigneeName: yup.string().trim().required('Assignee Name is required'),
      email: yup
        .string()
        .trim()
        .notRequired()
        .test('validateEmail', 'Invalid email address', (value) => {
          if (value) {
            return /^[a-zA-Z0-9](?!.*[._-]{2})[a-zA-Z0-9._-]*[a-zA-Z0-9]?@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/.test(
              value
            );
          }

          return true;
        }),
      designation: yup.string().trim().required('Designation is required'),
      organization: yup.string().trim().required('Organization is required'),
      remarks: yup
        .string()
        .trim()
        .notRequired()
        .max(200, 'Remarks should not exceed 200 characters'),
      isActive: yup.bool().required('Status is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(assigneeSchema);

  const {
    control: filterControl,
    handleSubmit: filterSubmit,
    reset: filterReset
  } = useForm();

  const formInputs = [
    {
      name: 'assigneeName',
      required: true
    },
    {
      name: 'designation',
      required: true
    },
    {
      name: 'email',
      label: 'Email Address',
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'phone',
      label: 'Phone Number',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'organization',
      required: true
    },
    {
      name: 'isActive',
      required: true,
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    {
      name: 'remarks',
      controller: TextAreaInputController
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  //#region Greetings Queries
  const searchFields = [
    {
      name: 'assigneeCode'
    },
    {
      name: 'Phone',
      label: 'Phone Number'
    },
    {
      name: 'Designation'
    },
    {
      name: 'Organization'
    },
    {
      name: 'IsActive',
      label: 'Status',
      controller: SelectInputController,
      inputProps: {
        options: [
          {
            id: 'true',
            name: 'Active'
          },
          {
            id: 'false',
            name: 'Inactive'
          }
        ]
      }
    }
  ];

  const {
    data: { data: allGreetings = {} } = {},
    isLoading: allGreetingsSupplierLoading,
    refetch: allGreetingsRefetch
  } = useQuery(
    [
      `/api/Assignee/GetAll?PageNumber=${page}&PageSize=${size}&AssigneeName=${searchParam}&${queryFilters}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const { data: { data: greetingForUpdate = {} } = {} } = useQuery(
    [`/api/Assignee/Get/${greetingId}`],
    {
      enabled: !!greetingId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setGreetingId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'assigneeCode'
    },
    {
      field: 'assigneeName',
      headerName: 'Name'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'designation'
    },
    {
      field: 'organization'
    },
    {
      field: 'remarks'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={MeetAndGreetComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={greetingId === row?.id}
                onClick={() => setGreetingId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={MeetAndGreetComponentCode.Delete}>
              <button
                onClick={() => handleSupplierDelete(row?.id)}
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
  //#endregion

  //#region Greetings Mutations
  const { mutate: greetingsCreateMutation, isLoading: greetingsCreateLoading } =
    useGreetingsCreate({
      endpoint: '/api/Assignee/Add',
      onSuccess: () => {
        allGreetingsRefetch();
        reset();
      }
    });

  const { mutate: greetingsUpdateMutation, isLoading: greetingsUpdateLoading } =
    useGreetingsUpdate({
      endpoint: '/api/Assignee/Update',
      onSuccess: () => {
        reset();
        setGreetingId(null);
        allGreetingsRefetch();
      }
    });

  const { mutate: greetingDeleteMutation } = useGreetingsDelete({
    endpoint: '/api/Assignee/Delete',
    onSuccess: () => {
      allGreetingsRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (greetingId) {
      data['id'] = greetingId;
      greetingsUpdateMutation(data);
    } else {
      greetingsCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setGreetingId(null);
    reset();
  };

  const handleSupplierDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    greetingDeleteMutation(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Assignee" motherMenu="Configuration" />
      <FormPermissionWrapper
        addComponentCode={MeetAndGreetComponentCode.Add}
        updateComponentCode={MeetAndGreetComponentCode.Update}
        isUpdating={!!greetingId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {greetingForUpdate?.id ? 'Update' : 'Add'} Assignee
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(greetingForUpdate)}
                isUpdating={!!greetingForUpdate?.id}
                isLoading={greetingsCreateLoading || greetingsUpdateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={MeetAndGreetComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Assignee List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Name" />
                <button
                  className={`action-btn-rounded ${
                    show ? 'bg-danger' : 'bg-primary'
                  }`}
                  onClick={toggleFilterMenu}>
                  <i
                    className={`fa ${
                      show ? 'fa-times' : 'fa-filter'
                    } text-white fs-5 d-block`}
                  />
                </button>
              </div>
            </div>

            <FilterFormBuilder
              control={filterControl}
              handleSubmit={filterSubmit}
              reset={filterReset}
              show={show}
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
            />
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allGreetings?.data}
              tableLoading={allGreetingsSupplierLoading}
            />

            <TablePagination
              totalPages={allGreetings?.totalPages}
              totalRecords={allGreetings?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default GreetingsAssignee;
