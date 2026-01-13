import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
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
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const AirlineWiseBaggageAllowance = () => {
  const [allowanceId, setAllowanceId] = useState('');
  const { airlinePageId } = useParams();
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const schema = yup
    .object()
    .shape({
      cabinClassId: validateNumber().required('Cabin Class is Required'),
      description: yup
        .string()
        .trim()
        .required('Description required')
        .max(500, 'Description should be less than 500 characters')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(schema);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const formInputs = [
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: cabinClassesOptions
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

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setValue('description', data?.description);
    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const {
    data: { data: allData = {} } = {},
    isLoading: allDataLoading,
    refetch: allDataRefetch
  } = useQuery(
    [
      `/api/AirlineWiseBaggageAllowance/GetAll?PageNumber=${page}&PageSize=${size}&AirlineName=${searchParam}&AirlinePageId=${airlinePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/AirlineWiseBaggageAllowance/Get/${allowanceId}`],
    {
      enabled: !!allowanceId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setAllowanceId('');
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
      field: 'airlineName'
    },
    {
      field: 'cabinClass'
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => {
        return !value
          ? 'N/A'
          : value?.length > 30
            ? value?.replace(/<[^>]*>|&[\w#]+;/gi, ' ').slice(0, 30) + '...'
            : value;
      }
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={AdminComponentCode.BaggageAllowanceUpdate}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={allowanceId === row?.id}
                onClick={() => setAllowanceId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/AirlineWiseBaggageAllowance/Add',
      onSuccess: () => {
        allDataRefetch();
        reset();
      }
    });

  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlineWiseBaggageAllowance/Update',
      onSuccess: () => {
        reset();
        setAllowanceId(null);
        allDataRefetch();
      }
    });

  const handleFormSubmit = (data) => {
    if (detectUnsafeHtml(data.description)) return;

    if (allowanceId) {
      data['id'] = allowanceId;
      updateMutation({ ...data, airlinePageId: parseInt(airlinePageId) });
    } else {
      createMutation({ ...data, airlinePageId: parseInt(airlinePageId) });
    }
  };

  const handleFormReset = () => {
    setAllowanceId(null);
    reset();
  };

  return (
    <div>
      <PageTitle
        activeMenu="Airline Wise Baggage Allowance"
        motherMenu="Airline Wise Page Setup"
        isBack
      />

      <FormPermissionWrapper
        addComponentCode={AdminComponentCode.BaggageAllowanceAdd}
        updateComponentCode={AdminComponentCode.BaggageAllowanceUpdate}
        isUpdating={!!allowanceId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {allowanceId ? 'Update' : 'Create'} Airline Wise Baggage Allowance
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)} id="baggage-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <div className="row form-group">
                <div className="col-xl-12">
                  {/* description */}
                  <div className="form-group mb-3 row">
                    <div className="col-xl-2">
                      <FormInputLabel
                        label={'Description'}
                        inputName={'description'}
                        required
                      />
                    </div>
                    <div className="col-xl-9 ps-1">
                      <RichTextEditorController
                        minHeight="400"
                        control={control}
                        name="description"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(singleData)}
                isUpdating={!!allowanceId}
                isLoading={createLoading || updateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper
        componentCode={AdminComponentCode.BaggageAllowanceView}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">
                Airline Wise Baggage Allowance List
              </h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Airline Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allData?.data}
              tableLoading={allDataLoading}
            />

            <TablePagination
              totalPages={allData?.totalPages}
              totalRecords={allData?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default AirlineWiseBaggageAllowance;
