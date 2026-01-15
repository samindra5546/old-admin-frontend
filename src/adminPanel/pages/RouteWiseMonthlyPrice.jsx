import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateAmount } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const RouteWiseMonthlyPrice = () => {
  const [priceId, setPriceId] = useState('');
  const { page, size, rollbackPageByRecords } = useUrlPagination();
  const { routePageId } = useParams();

  const defaultValues = {
    isActive: true
  };

  const schema = yup
    .object()
    .shape({
      slugId: yup
        .number()
        .typeError('Please select a Slug')
        .required('Please select a Slug'),
      month: yup.string().trim().required('Month is required'),
      price: validateAmount({ allowDecimal: false }).required(
        'Price is required'
      )
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const {
    data: { data: data = {} } = {},
    isLoading: dataLoading,
    refetch
  } = useQuery(
    [
      `/api/MonthlyPrices/GetAll?PageNumber=${page}&PageSize=${size}&SlugId=${routePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { refetch: singleRefetch } = useQuery(
    [`/api/MonthlyPrices/Get/${priceId}`, priceId],
    {
      enabled: !!priceId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setPriceId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { data: { data: slugs = [] } = {} } = useQuery([
    '/api/Slugs/GetDropdownForSlugs'
  ]);

  // Post Mutation
  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/MonthlyPrices/Add',
      onSuccess: () => {
        refetch();
        reset({ ...defaultValues });
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/MonthlyPrices/Update',
      onSuccess: () => {
        setPriceId();
        refetch();
        reset({ ...defaultValues });
      }
    });

  const { mutate: deleteMutation } = useAdminPanelDelete({
    endpoint: '/api/MonthlyPrices/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!priceId) {
      createMutation(data);
    } else {
      data.id = priceId;
      updateMutation(data);
    }
  };

  const setFormValue = (data) => {
    reset();
    inputFields.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    reset({ ...defaultValues });
  };

  const inputFields = [
    {
      name: 'slugId',
      label: 'Slug',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: slugs,
        showLabelForSlug: true
      }
    },
    {
      name: 'month',
      label: 'Month (Calender)',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: [
          { name: 'January', id: 'January' },
          { name: 'February', id: 'February' },
          { name: 'March', id: 'March' },
          { name: 'April', id: 'April' },
          { name: 'May', id: 'May' },
          { name: 'June', id: 'June' },
          { name: 'July', id: 'July' },
          { name: 'August', id: 'August' },
          { name: 'September', id: 'September' },
          { name: 'October', id: 'October' },
          { name: 'November', id: 'November' },
          { name: 'December', id: 'December' }
        ]
      }
    },
    {
      name: 'price',
      label: 'Price from (BDT)',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Status',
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
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'slugName'
    },
    {
      field: 'month'
    },
    {
      field: 'price',
      headerName: 'Price from (BDT)'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      bodyClasses: 'text-center',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseMonthlyPriceUpdate}>
            <button
              onClick={() => setPriceId(row?.id)}
              disabled={priceId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>{' '}
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseMonthlyPriceDelete}>
            <button
              onClick={() => handleDelete(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Route Wise Monthly Price"
        motherMenu="Route Wise Page"
        isBack
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.RouteWiseMonthlyPriceAdd}
            updateComponentCode={AdminComponentCode.RouteWiseMonthlyPriceUpdate}
            isUpdating={priceId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {priceId ? 'Update' : 'Create'} Route Wise Monthly Price
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(handleFormSubmit)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={createLoading || updateLoading}
                      onFormReset={() => {
                        reset({ ...defaultValues });
                        setPriceId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!priceId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            permissionCode={AdminComponentCode.RouteWiseMonthlyPriceView}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Route Wise Monthly Price List</h4>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={data?.data}
                  tableLoading={dataLoading}
                />

                <TablePagination
                  totalPages={data?.totalPages}
                  totalRecords={data?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseMonthlyPrice;
