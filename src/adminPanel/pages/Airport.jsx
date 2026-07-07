import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import AirportTable from '../components/AdminPanel/AirportTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';
import useAdminPanelReportDownloader from '../hooks/useAdminPanelReportDownloader';

const Airport = () => {
  const [airportIdForUpdate, setAirportIdForUpdate] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //airport create schema
  const airport_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Airport Name is required')
        .max(100, 'Airport Name should not be more than 100 characters')
        .matches(
          /^[a-zA-Z\s.'-]+$/,
          'Only letters, spaces, and valid characters (apostrophes, hyphens, periods) are allowed'
        ),
      code: yup
        .string()
        .trim()
        .required('Airport Code is required')
        .max(3, 'Airport Code should not be more than 3 characters')
        .matches(
          /^[a-zA-Z0-9]+$/,
          'Airport Code should not contain special characters'
        ),
      countryId: yup
        .number()
        .typeError('Please select a Country')
        .required('Please select a Country'),
      cityId: yup
        .number()
        .typeError('Please select a City')
        .required('Please select a City')
    })
    .required();

  // airport submit form
  const { control, handleSubmit, setValue, setFocus, reset, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(airport_schema)
  });

  const countryId = watch('countryId');

  // airport List Query
  const {
    data: { data: allAirports = {} } = {},
    isLoading: allAirportsLoading,
    refetch
  } = useQuery(
    [
      `/api/Airport/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  // get single airport
  const { data: { data: singleAirport = {} } = {}, refetch: singleRefetch } =
    useQuery([`/api/Airport/Get/${airportIdForUpdate}`, airportIdForUpdate], {
      enabled: !!airportIdForUpdate,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setAirportIdForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    });

  useEffect(() => {
    const updatingCountryId =
      !!singleAirport?.countryId && !isNaN(singleAirport?.countryId)
        ? Number(singleAirport?.countryId)
        : null;
    const formCountryId =
      !!countryId && !isNaN(countryId) ? Number(countryId) : null;

    if (updatingCountryId !== formCountryId) {
      setValue('cityId', null);
    } else {
      setValue('cityId', singleAirport?.cityId);
    }
  }, [countryId]);

  // get all countries
  const { data: { data: allCountries = [] } = {} } = useQuery([
    '/api/Country/DropdownForCountries'
  ]);

  // get all cities
  const { data: { data: allCities = [] } = {} } = useQuery(
    [`/api/Airport/DropdownForCitiesByCountryId/${countryId}`],
    {
      enabled: !!countryId
    }
  );

  // Post Mutation
  const { mutate: airportPostMutation, isLoading: airportPostLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Airport/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: airportUpdateMutation, isLoading: airportUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Airport/Update',
      onSuccess: () => {
        setAirportIdForUpdate();
        refetch();
        reset();
      }
    });

  // json download handler
  const { isDownloadingReport, reportDownloaderFn } =
    useAdminPanelReportDownloader();

  const reportDownloadHandler = (downloadType) => {
    reportDownloaderFn({
      apiEndpoint: '/api/Airport/DownloadAirportsJson',
      fallbackFileName: 'Airports',
      fileType: downloadType
    });
  };

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!airportIdForUpdate) {
      airportPostMutation(data);
    } else {
      data.id = airportIdForUpdate;
      airportUpdateMutation(data);
    }
  };

  const setFormValue = (airport) => {
    reset();
    inputFields.forEach(({ name }) => {
      setValue(name, airport[name]);
    });

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  // airport update handler
  const airportUpdateHandler = (airportId) => {
    setAirportIdForUpdate(airportId);
  };

  const inputFields = [
    {
      name: 'name',
      label: 'Airport Name',
      required: true
    },
    {
      name: 'countryId',
      label: 'Country',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: allCountries
      }
    },
    {
      name: 'code',
      label: 'Airport Code',
      required: true,
      inputProps: {
        placeholder: 'e.g. DXB, JFK, SFO'
      }
    },
    {
      name: 'cityId',
      label: 'City',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: allCities
      }
    },
    {
      name: 'latDeg',
      label: 'Latitude',
      inputProps: {
        type: "number",
        placeholder: 'e.g. 23.7925'
      }
    },
    {
      name: 'longDeg',
      label: 'Longitude',
      inputProps: {
        type: "number",
        placeholder: 'e.g. 90.4078'
      }
    },
    {
      name: 'isDomestic',
      label: 'Is Domestic',
      switchLabel: 'Is Domestic',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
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

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airport"
        motherMenu="Configuration"
        pageContent="Airport"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={airportIdForUpdate}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {airportIdForUpdate ? 'Update' : 'Create'} Airport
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
                      isLoading={airportPostLoading || airportUpdateLoading}
                      onFormReset={() => {
                        reset();
                        setAirportIdForUpdate(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!airportIdForUpdate}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper permissionCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Airports List</h4>

                <div className="d-flex gap-2">
                  <TableSearchBar placeholderText="Enter Airport Code" />
                  <PermissionWrapper
                    componentCode={AdminComponentCode.DownloadReport}>
                    <button
                      title="Download Airport JSON"
                      disabled={isDownloadingReport}
                      id="download-json-btn"
                      className="btn btn-secondary px-3"
                      onClick={() => reportDownloadHandler('json')}>
                      <i className="fa-solid fa-download"></i> JSON
                    </button>
                  </PermissionWrapper>
                </div>
              </div>

              <div className="card-body">
                <AirportTable
                  data={allAirports}
                  updateHandler={airportUpdateHandler}
                  dataLoading={allAirportsLoading}
                  refetch={refetch}
                  reset={reset}
                  id={airportIdForUpdate}
                  setId={setAirportIdForUpdate}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default Airport;
