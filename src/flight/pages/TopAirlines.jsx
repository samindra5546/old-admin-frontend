import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import TopAirlinesTable from '../components/Flight/TopAirlines/TopAirlinesTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const TopAirlines = () => {
  const inputFormRef = useRef(null);
  const [topAirlineId, setTopAirlineId] = useState('');
  const { ImageConfiguration = {} } = useConfigurationContext();

  const TopAirlineImageUrlWidth = ImageConfiguration?.TopAirlineImageUrlWidth;
  const TopAirlineImageUrlHeight = ImageConfiguration?.TopAirlineImageUrlHeight;

  //getting all top airlines
  const {
    data: topAirlinesData = {},
    isLoading: topAirlinesLoading,
    refetch
  } = useQuery(['/api/TopAirline/GetAll']);

  //getting airlines
  const { data: { data: airlinesData = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForAirlines'],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //POST Add top airlines
  const { isLoading: addTopAirlinesLoading, mutate: addTopAirlines } =
    useFlightCreate({
      endpoint: '/api/TopAirline/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  //update top airlines
  const { isLoading: updateTopAirlinesLoading, mutate: updateTopAirlines } =
    useFlightUpdate({
      endpoint: '/api/TopAirline/Update',
      isMultiPart: true,
      onSuccess: () => {
        setTopAirlineId('');
        refetch();
        reset();
      }
    });

  const { data: { data: singleTopAirline = {} } = {} } = useQuery(
    [`/api/TopAirline/Get/${topAirlineId}`],
    {
      enabled: !!topAirlineId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setTopAirlineId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //Top Airlines create schema
  const topAirlines_schema = yup
    .object()
    .shape({
      airlineId: yup
        .number()
        .typeError('Airline is required')
        .required('Airline is required'),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().trim().required('Image is required');
        }
      })
    })
    .required();

  //Top Airlines update schema
  const topAirlines_update_schema = yup
    .object()
    .shape({
      airlineId: yup
        .number()
        .typeError('Airline is required')
        .required('Airline is requiredddddd'),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().trim().notRequired();
        }
      })
    })
    .required();

  // hook form
  const { handleSubmit, setValue, clearErrors, setFocus, control, reset } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(
        topAirlineId ? topAirlines_update_schema : topAirlines_schema
      ),
      defaultValues: {
        image: undefined
      }
    });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };

    if (topAirlineId) {
      payload.id = topAirlineId;
      updateTopAirlines(payload);
    } else {
      addTopAirlines(payload);
    }
  };

  const setFormValues = (airline) => {
    reset();
    setValue('airlineId', airline?.airlineId);
    setValue('isActive', airline?.isActive);
    setValue('image', airline?.imageUrl);

    setFocus('airlineId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  const topAirlineUpdateHandler = (id) => {
    setTopAirlineId(id);
  };

  const handleFormReset = () => {
    reset();
    setTopAirlineId(null);
  };

  const formInputs = [
    {
      name: 'airlineId',
      label: 'Airline Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airlinesData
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
    },
    {
      name: 'image',
      label: 'Airline Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TopAirlineImageUrlWidth,
        height: TopAirlineImageUrlHeight,
        aspectRatio: TopAirlineImageUrlWidth / TopAirlineImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TopAirlineImageUrlWidth}px X Height: ${TopAirlineImageUrlHeight}px)`
      }
    }
  ];

  return (
    <div>
      <PageTitle activeMenu="Top Airlines" motherMenu="Configuration" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!topAirlineId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {topAirlineId ? 'Update' : 'Create'} Top Airlines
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
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleTopAirline)}
                      isUpdating={!!topAirlineId}
                      isLoading={
                        addTopAirlinesLoading || updateTopAirlinesLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Top Airlines List</h4>
              </div>
              <div className="card-body">
                <TopAirlinesTable
                  topAirlinesData={topAirlinesData.data}
                  topAirlineUpdateHandler={topAirlineUpdateHandler}
                  topAirlinesLoading={topAirlinesLoading}
                  refetch={refetch}
                  clearErrors={clearErrors}
                  topAirlineId={topAirlineId}
                  reset={reset}
                  setTopAirlineId={setTopAirlineId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </div>
  );
};

export default TopAirlines;
