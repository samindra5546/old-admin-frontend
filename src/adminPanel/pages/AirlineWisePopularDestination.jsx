import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const AirlineWisePopularDestination = () => {
  const { airlinePageId } = useParams();
  const [destinationId, setDestinationId] = useState(null);
  const { page, size, searchParam } = useUrlPagination();
  const inputFormRef = useRef(null);

  const {
    isLoading: allDataLoading,
    refetch,
    data: { data: allData = {} } = {}
  } = useQuery([
    `/api/AirlineWisePopularDestination/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}&AirlinePageId=${airlinePageId}`
  ]);

  const { data: { data: airports = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForAirports`],
    {
      cacheTime: 0,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  const baseSchema = yup.object({
    destinationAirportId: validateNumber().required(
      'Destination Airport is Required'
    ),
    startingPrice: validateNumber()
      .required('Starting Price is required')
      .integer('Starting price should be integer')
      .min(0, 'Starting price should be at least 0')
      .max(9999999999, 'Starting price should not more than 10 digits'),
    imagePathName: !destinationId
      ? yup
          .mixed()
          .required('Destination Image is required')
          .test('required', 'Destination Image is required', (value) => {
            return value && Object.keys(value).length > 0;
          })
          .test('fileSize', 'Maximum file size 2MB', (value) => {
            return value?.size <= 2 * 1024 * 1024;
          })
      : yup.lazy((value) => {
          if (typeof value === 'object') {
            return yup
              .mixed()
              .test('fileSize', 'Maximum file size 2MB', (value) => {
                return value?.size <= 2 * 1024 * 1024;
              })
              .required('Destination Image is required');
          } else {
            return yup.string().notRequired();
          }
        })
  });

  const { refetch: singleRefetch } = useQuery(
    [`/api/AirlineWisePopularDestination/Get/${destinationId}`],
    {
      enabled: !!destinationId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setDestinationId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: addMutate, isLoading: addLoading } = useAdminPanelCreate({
    endpoint: '/api/AirlineWisePopularDestination/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlineWisePopularDestination/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setDestinationId('');
      }
    });

  // hot deals submit form
  const { handleSubmit, setValue, setFocus, reset, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(baseSchema)
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      airlinePageId: airlinePageId,
      imagePathName:
        typeof data.imagePathName === 'object' ? data.imagePathName : null,
      isImageDeleted: !data.imagePathName
    };

    if (destinationId) {
      payload.id = destinationId;
      updateMutate(payload);
    } else {
      addMutate(payload);
    }
  };

  // hot deals update handler
  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setValue('imagePathName', data?.imageUrl);

    setFocus('destinationAirportId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'destinationAirportId',
      label: 'Destination Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports
      }
    },
    {
      name: 'startingPrice',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      label: 'Destination Image',
      name: 'imagePathName',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: '(Aspect Ratio 2:3 Recommended)'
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

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'airlineName',
      headerName: 'Airline'
    },
    {
      field: 'destinationAirportName',
      headerName: 'Destination Airport'
    },
    {
      field: 'startingPrice'
    },
    {
      field: 'imageUrl',
      headerName: 'Destination Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            src={value}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          'N/A'
        )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'w-10 text-center sticky-col-right',
      bodyClasses: 'w-10 text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper
            componentCode={
              AdminComponentCode.AirlineWisePopularDestinationUpdate
            }>
            <button
              onClick={() => setDestinationId(row?.id)}
              title="Edit"
              disabled={destinationId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Airline Wise Popular Destination"
        motherMenu="Airline Wise Page Setup"
        pageContent="Airline Wise Popular Destination"
        isBack
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.AirlineWisePopularDestinationAdd}
          updateComponentCode={
            AdminComponentCode.AirlineWisePopularDestinationUpdate
          }>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {destinationId ? 'Update' : 'Create'} Airline Wise Popular
                  Destination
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
                        setDestinationId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={destinationId}
                      isLoading={addLoading || updateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <PermissionWrapper
          componentCode={AdminComponentCode.AirlineWisePopularDestinationView}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">
                  Airline Wise Popular Destination List
                </h4>
                <TableSearchBar placeholderText="Enter Destination Airport" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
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
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default AirlineWisePopularDestination;
