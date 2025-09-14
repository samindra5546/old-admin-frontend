import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const LoyaltyPointConfiguration = () => {
  const [loyaltyPointId, setLoyaltyPointId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const schema = yup
    .object()
    .shape({
      loyaltyPoint: validateNumber()
        .required('Loyalty Point is required')
        .min(0, 'Loyalty Point is should be greater than or equal 0')
        .max(500, 'Loyalty point must be less than or equal to 500.')
        .integer('Loyalty Point should be an integer'),
      minimumSpendAmount: validateNumber()
        .required('Total Spend Amount (From) is required')
        .min(
          0,
          'Total Spend Amount (From) is should be greater than or equal 0'
        )
        .integer('Total Spend Amount (From) should be an integer'),
      maximumSpendAmount: validateNumber()
        .required('Total Spend Amount (To) is required')
        .min(0, 'Total Spend Amount (To) is should be greater than or equal 0')
        .integer('Total Spend Amount (To) should be an integer')
    })
    .required();
  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(schema);

  const formInputs = [
    {
      name: 'minimumSpendAmount',
      label: 'Total Spend Amount (From)',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'maximumSpendAmount',
      label: 'Total Spend Amount (To)',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'loyaltyPoint',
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
    data: { data: allLoyaltyPoints = {} } = {},
    isLoading: allLoyaltyPointsLoading,
    refetch: allLoyaltyPointRefetch
  } = useQuery(
    [
      `/api/LoyaltyConfiguration/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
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

  const { data: { data: loyaltyDataForUpdate = {} } = {} } = useQuery(
    [`/api/LoyaltyConfiguration/Get/${loyaltyPointId}`],
    {
      enabled: !!loyaltyPointId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setLoyaltyPointId('');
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
      field: 'minimumSpendAmount',
      headerName: 'Total Spend Amount Range (From)'
    },
    {
      field: 'maximumSpendAmount',
      headerName: 'Total Spend Amount Range (To)'
    },
    {
      field: 'loyaltyPoint'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={loyaltyPointId === row?.id}
                onClick={() => setLoyaltyPointId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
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

  //#region Loyalty Configuration Mutations
  const {
    mutate: loyaltyPointCreateMutation,
    isLoading: loyaltyPointCreateLoading
  } = useFlightCreate({
    endpoint: '/api/LoyaltyConfiguration/Add',
    onSuccess: () => {
      allLoyaltyPointRefetch();
      reset();
    }
  });

  const {
    mutate: loyaltyPointUpdateMutation,
    isLoading: loyaltyPointUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/LoyaltyConfiguration/Update',
    onSuccess: () => {
      reset();
      setLoyaltyPointId(null);
      allLoyaltyPointRefetch();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/LoyaltyConfiguration/Delete',
    onSuccess: () => {
      allLoyaltyPointRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (loyaltyPointId) {
      data['id'] = loyaltyPointId;
      loyaltyPointUpdateMutation(data);
    } else {
      loyaltyPointCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setLoyaltyPointId(null);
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
        activeMenu="Loyalty Point Configuration"
        motherMenu="Discount Setup"
      />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode.Add}
        updateComponentCode={FlightComponentCode.Update}
        isUpdating={loyaltyPointId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {loyaltyPointId ? 'Update' : 'Create'} Loyalty Point
            </h4>
          </div>
          <div className="card-body">
            <form
              onSubmit={handleSubmit(handleFormSubmit)}
              id="loyalty-point-form">
              <SimpleFormBuilder
                isSingleColumn
                control={control}
                formInputs={formInputs}
              />
              <SimpleFormActions
                isSingleColumn
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(loyaltyDataForUpdate)}
                isUpdating={!!loyaltyPointId}
                isLoading={
                  loyaltyPointCreateLoading || loyaltyPointUpdateLoading
                }
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={FlightComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Loyalty Point List</h4>
            </div>
          </div>

          <div className="card-body">
            <SimpleTableBuilder
              columns={tableColumns}
              data={allLoyaltyPoints?.data}
              tableLoading={allLoyaltyPointsLoading}
            />

            <TablePagination
              totalPages={allLoyaltyPoints?.totalPages}
              totalRecords={allLoyaltyPoints?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default LoyaltyPointConfiguration;
