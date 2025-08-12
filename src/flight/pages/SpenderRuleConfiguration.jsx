import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const SpenderRuleConfiguration = () => {
  const [spenderRuleId, setSpenderRuleId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const spenderRuleSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Category name required')
        .max(100, 'Category name should be less than 100 characters'),
      minimumSpendAmount: validateNumber()
        .required('Total Spend Amount Range (From) is required')
        .max(
          1000000000,
          'Total Spend Amount Range (From) should be less than 1000000000'
        )
        .integer('Total Spend Amount Range (From) should be an integer'),
      maximumSpendAmount: validateNumber()
        .required('Total Spend Amount Range (To) is required')
        .max(
          1000000000,
          'Total Spend Amount Range (To) should be less than 1000000000'
        )
        .integer('Total Spend Amount Range (To) should be an integer')
    })
    .required();
  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(spenderRuleSchema);

  const formInputs = [
    {
      name: 'name',
      label: 'Category Name',
      required: true
    },
    {
      name: 'minimumSpendAmount',
      label: 'Total Spend Amount Range (From)',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'maximumSpendAmount',
      label: 'Total Spend Amount Range (To)',
      required: true,
      inputProps: { type: 'number' }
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

  const {
    data: { data: allSpenderRules = {} } = {},
    isLoading: allSpenderRulesLoading,
    refetch: allSpenderRulesRefetch
  } = useQuery(
    [
      `/api/SpenderCategory/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { data: { data: spenderDataForUpdate = {} } = {} } = useQuery(
    [`/api/SpenderCategory/Get/${spenderRuleId}`],
    {
      enabled: !!spenderRuleId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSpenderRuleId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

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
      headerName: 'Category Name'
    },
    {
      field: 'minimumSpendAmount',
      headerName: 'Total Spend Amount Range (From)'
    },
    {
      field: 'maximumSpendAmount',
      headerName: 'Total Spend Amount Range (To)'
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
                disabled={spenderRuleId === row?.id}
                onClick={() => setSpenderRuleId(row?.id)}>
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
  //#endregion

  const {
    mutate: spenderRulesCreateMutation,
    isLoading: spenderRulesCreateLoading
  } = useFlightCreate({
    endpoint: '/api/SpenderCategory/Add',
    onSuccess: () => {
      allSpenderRulesRefetch();
      reset();
    }
  });

  const {
    mutate: spenderRulesUpdateMutation,
    isLoading: spenderRulesUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/SpenderCategory/Update',
    onSuccess: () => {
      reset();
      setSpenderRuleId(null);
      allSpenderRulesRefetch();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/SpenderCategory/Delete',
    onSuccess: () => {
      allSpenderRulesRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (spenderRuleId) {
      data['id'] = spenderRuleId;
      spenderRulesUpdateMutation(data);
    } else {
      spenderRulesCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setSpenderRuleId(null);
    reset();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  return (
    <div>
      <PageTitle
        activeMenu="Spender Rule Configuration"
        motherMenu="Discount Setup"
      />

      <FormPermissionWrapper
        addComponentCode={AdminComponentCode.Add}
        updateComponentCode={AdminComponentCode.Update}
        isUpdating={!!spenderRuleId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {spenderRuleId ? 'Update' : 'Create'} Spender Rules
            </h4>
          </div>
          <div className="card-body">
            <form
              onSubmit={handleSubmit(handleFormSubmit)}
              id="spender-rules-form">
              <SimpleFormBuilder
                isSingleColumn
                control={control}
                formInputs={formInputs}
              />
              <SimpleFormActions
                isSingleColumn
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(spenderDataForUpdate)}
                isUpdating={!!spenderRuleId}
                isLoading={
                  spenderRulesCreateLoading || spenderRulesUpdateLoading
                }
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Spender Rules List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <SimpleTableBuilder
              columns={tableColumns}
              data={allSpenderRules?.data}
              tableLoading={allSpenderRulesLoading}
            />

            <TablePagination
              totalPages={allSpenderRules?.totalPages}
              totalRecords={allSpenderRules?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default SpenderRuleConfiguration;
