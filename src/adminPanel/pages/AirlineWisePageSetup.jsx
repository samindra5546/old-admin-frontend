import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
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
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const AirlineWisePageSetup = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [airlineId, setAirlineId] = useState(null);

  const {
    refetch,
    isLoading: allDataLoading,
    data: { data: allData = {} } = {}
  } = useQuery(
    [
      `/api/AirlinePageSetup/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/Airline/DropdownForAirlines'
  ]);

  const { data: { data: airports = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForAirportWithCities`
  ]);

  // getting single Airline Wise Page Setup data
  const { refetch: singleRefetch } = useQuery(
    [`/api/AirlinePageSetup/Get/${airlineId}`],
    {
      enabled: !!airlineId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setAirlineId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addMutation, isLoading: addLoading } = useAdminPanelCreate({
    endpoint: '/api/AirlinePageSetup/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlinePageSetup/Update',
      onSuccess: () => {
        setAirlineId(null);
        refetch();
        reset();
      }
    });

  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/AirlinePageSetup/Delete',
      onSuccess: () => {
        refetch();
      }
    });

  const deleteHandler = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutate(id);
    reset();
  };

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
      field: 'title'
    },
    {
      field: 'contactDetails'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          activeText="Yes"
          inactiveText="No"
          showIcon={false}
          isActive={value}
        />
      )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center sticky-col-right',
      bodyClasses: 'w-10 text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setAirlineId(row?.id)}
              disabled={airlineId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && airlineId === row?.id ? (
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

  // Airline Wise Page Setup validation schema
  const schema = yup
    .object()
    .shape({
      airlineId: validateNumber().required('Airline is Required'),
      hubAirportId: validateNumber().required('Hub Airport is Required'),
      slugName: yup
        .string()
        .trim()
        .required('Slug Name is Required')
        .max(200, 'Slug Name must be at most 200 characters'),
      title: yup
        .string()
        .trim()
        .required('Title is Required')
        .max(200, 'Title must be at most 200 characters'),
      contactDetails: yup
        .string()
        .trim()
        .required('Contact Details is Required')
        .max(500, 'Contact Details must be at most 500 characters'),
      websiteUrl: yup
        .string()
        .trim()
        .required('Website URL is Required')
        .max(200, 'Website URL must be at most 200 characters'),
      iataCode: yup
        .string()
        .trim()
        .required('IATA Code is Required')
        .max(100, 'IATA Code must be at most 100 characters'),
      icaoCode: yup
        .string()
        .trim()
        .required('ICAO Code is Required')
        .max(100, 'ICAO Code must be at most 100 characters'),
      fleetSize: yup.string().trim().required('Fleet Size is Required'),
      foundedYear: yup.string().trim().required('Founded Year is Required'),
      heroImagePathName: yup
        .string()
        .trim()
        .required('Hero Image Path Name is Required')
        .max(200, 'Hero Image Path Name must be at most 200 characters'),
      destinationDetails: yup
        .string()
        .trim()
        .required('Destination Details is Required')
        .max(200, 'Destination Details must be at most 200 characters'),
      description: yup
        .string()
        .trim()
        .required('Description is Required')
        .max(500, 'Description must be at most 500 characters'),
      address: yup
        .string()
        .trim()
        .required('Address is Required')
        .max(500, 'Address must be at most 500 characters')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const formSubmitHandler = (data) => {
    const playLoad = {
      ...data
    };

    if (!airlineId) {
      addMutation(playLoad);
    } else {
      updateMutation({
        id: airlineId,
        ...playLoad
      });
    }
  };

  const setFormValues = (data) => {
    reset();

    inputFields.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  const inputFields = [
    {
      name: 'airlineId',
      label: 'Airline',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airlines
      }
    },
    {
      name: 'hubAirportId',
      label: 'Hub Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports
      }
    },
    {
      name: 'slugName',
      required: true
    },
    {
      name: 'title',
      required: true
    },
    {
      name: 'contactDetails',
      required: true
    },
    {
      name: 'websiteUrl',
      label: 'Website URL',
      required: true
    },
    {
      name: 'iataCode',
      label: 'IATA Code',
      required: true
    },
    {
      name: 'icaoCode',
      label: 'ICAO Code',
      required: true
    },
    {
      name: 'fleetSize',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'foundedYear',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'heroImagePathName',
      required: true
    },
    {
      name: 'destinationDetails',
      required: true
    },
    {
      name: 'metaTitle'
    },
    {
      name: 'metaDescription'
    },
    {
      name: 'metaImageFileName'
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Is Active',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'address',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airline Wise Page Setup"
        motherMenu="Route Wise Page"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={airlineId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {airlineId ? 'Update' : 'Create'} Airline Wise Page Setup
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  {/* input form section */}
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(formSubmitHandler)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={addLoading || updateLoading}
                      onFormReset={() => {
                        reset();
                        setAirlineId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!airlineId}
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
                <h4 className="card-title">Airline Wise Page Setup List</h4>
                <TableSearchBar placeholderText="Enter Text" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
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
      </div>
    </Fragment>
  );
};

export default AirlineWisePageSetup;
