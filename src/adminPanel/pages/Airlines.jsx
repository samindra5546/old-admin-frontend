import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import AirlinesTable from '../components/AdminPanel/AirlinesTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';
import useAdminPanelReportDownloader from '../hooks/useAdminPanelReportDownloader';

//Airline create schema
const airline_schema = yup
  .object()
  .shape({
    name: yup
      .string()
      .trim()
      .required('Airline Name is required')
      .max(200, 'Airline Name should not be more than 200 characters')
      .matches(
        /^[a-zA-Z\s-]+$/,
        'Airline Name should not contain special characters or numbers'
      ),
    code: yup
      .string()
      .trim()
      .required('Airline Code is required')
      .max(50, 'Airline Code should not be more than 50 characters')
      .matches(
        /^[a-zA-Z0-9]+$/,
        'Airline Code should not contain special characters'
      )
  })
  .required();

const Airlines = () => {
  const [airlineId, setAirlineId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  // Airline submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(airline_schema)
  });

  // Airline List Query
  const {
    data: { data: allAirlines = {} } = {},
    isLoading: allAirlinesLoading,
    refetch
  } = useQuery(
    [
      `/api/Airline/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (response) => {
        toast.error(response?.data?.message);
      }
    }
  );

  // get single airline
  const { refetch: singleRefetch } = useQuery(
    [`/api/Airline/Get/${airlineId}`, airlineId],
    {
      enabled: !!airlineId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setAirlineId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Post Mutation
  const { mutate: airlinePostMutation, isLoading: airlinePostLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Airline/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: airlineUpdateMutation, isLoading: airlineUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Airline/Update',
      onSuccess: () => {
        setAirlineId();
        refetch();
        reset();
      }
    });

  // json download handler
  const { isDownloadingReport, reportDownloaderFn } =
    useAdminPanelReportDownloader();

  const reportDownloadHandler = (downloadType) => {
    reportDownloaderFn({
      apiEndpoint: '/api/Airline/DownloadAirlinesJson',
      fallbackFileName: 'Airlines',
      fileType: downloadType
    });
  };

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!airlineId) {
      airlinePostMutation(data);
    } else {
      data['id'] = airlineId;
      airlineUpdateMutation(data);
    }
  };

  const setFormValue = (airline) => {
    setValue('name', airline?.name);
    setValue('code', airline?.code);
    setValue('isPaymentFirst', airline?.isPaymentFirst);

    setFocus('name');
    window.scrollTo({
      top: 90,
      behavior: 'smooth'
    });
  };

  // airline update handler
  const airlineUpdateHandler = (airlineId) => {
    setAirlineId(airlineId);
  };

  const inputFields = [
    {
      name: 'name',
      label: 'Airline Name',
      required: true
    },
    {
      name: 'code',
      label: 'Airline Code',
      required: true
    },
    {
      name: 'isPaymentFirst',
      label: 'Payment First',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airlines"
        motherMenu="Configuration"
        pageContent="Airlines"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={!!airlineId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {airlineId ? 'Update' : 'Create'} Airline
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
                      isSingleColumn
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={airlinePostLoading || airlineUpdateLoading}
                      onFormReset={() => {
                        reset();
                        setAirlineId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!airlineId}
                      isSingleColumn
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
                <h4 className="card-title">Airlines List</h4>
                <div className="d-flex gap-2">
                  <TableSearchBar placeholderText="Enter Airline Code" />
                  <PermissionWrapper componentCode={AdminComponentCode.DownloadReport}>
                    <button
                      title="Download Airline JSON"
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
                <AirlinesTable
                  data={allAirlines}
                  updateHandler={airlineUpdateHandler}
                  dataLoading={allAirlinesLoading}
                  refetch={refetch}
                  reset={reset}
                  id={airlineId}
                  setId={setAirlineId}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default Airlines;
