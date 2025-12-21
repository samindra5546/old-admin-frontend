import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CodeShareBlockTable from '../components/Flight/CodeShareTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

function CodeShareBlock() {
  const [codeShareBlockId, setCodeShareBlockId] = useState(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  // form default values
  const formDefaultValues = {
    marketingAirlineId: '',
    operatingAirlineId: '',
    isActive: true
  };

  const { handleSubmit, setFocus, control, reset, refetch } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        marketingAirlineId: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Marketing Airline Is Required'),
        operatingAirlineId: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Operating Airline Is Required')
          .test(
            'not-same-airline',
            'Operating Airline must be different from Marketing Airline',
            function (value, context) {
              return value !== context.parent.marketingAirlineId;
            }
          )
      })
    ),
    defaultValues: formDefaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    const payload = { ...data };

    if (!codeShareBlockId) {
      codeShareBlockCreateMutate(payload);
    } else {
      payload['id'] = codeShareBlockId;
      codeShareBlockUpdateMutation(payload);
    }
  };

  // Add Mutation
  const {
    mutate: codeShareBlockCreateMutate,
    isLoading: codeShareBlockCreateIsLoading
  } = useFlightCreate({
    endpoint: '/api/CodeShareBlock/Add',
    onSuccess: () => {
      allCodeShareBlockDataRefetch();
      reset(formDefaultValues);
    }
  });

  // Update Mutation
  const {
    mutate: codeShareBlockUpdateMutation,
    isLoading: codeShareBlockUpdateIsLoading
  } = useFlightUpdate({
    endpoint: '/api/CodeShareBlock/Update',
    onSuccess: () => {
      allCodeShareBlockDataRefetch();
      reset(formDefaultValues);
      setCodeShareBlockId(null);
    }
  });

  // airline dropdown
  const { data: { data: airportList = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  // getting all code-share-block data
  const {
    refetch: allCodeShareBlockDataRefetch,
    isLoading: allCodeShareBlockDataIsLoading,
    data: { data: allCodeShareBlockData = {} } = {}
  } = useQuery(
    [
      `/api/CodeShareBlock/GetAll?AirlineCode=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //.........getting single code-share-block data.........//
  const { data: { data: singleCodeShareBlokData = {} } = {} } = useQuery(
    [`/api/CodeShareBlock/Get/${codeShareBlockId}`],
    {
      enabled: !!codeShareBlockId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setCodeShareBlockId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // form input components
  const formInputs = [
    {
      name: 'marketingAirlineId',
      label: 'Marketing Airline Code',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList
      }
    },
    {
      name: 'operatingAirlineId',
      label: 'Operating Airline Code',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList
      }
    },
    {
      name: 'isActive',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  // setting value for update
  const setFormValues = (data) => {
    const payload = {
      marketingAirlineId: data?.marketingAirlineId,
      operatingAirlineId: data?.operatingAirlineId,
      isActive: data?.isActive
    };

    reset(payload);

    setFocus('marketingAirlineId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  const handleFormReset = () => {
    reset({ ...formDefaultValues });
    setCodeShareBlockId(null);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Code Share Block" motherMenu="General Setup" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!codeShareBlockId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {codeShareBlockId ? 'Update' : 'Create'} Code Share Block
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valid"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() =>
                        setFormValues(singleCodeShareBlokData)
                      }
                      isUpdating={!!codeShareBlockId}
                      isLoading={
                        codeShareBlockCreateIsLoading ||
                        codeShareBlockUpdateIsLoading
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
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Code Share Block List</h4>
                <TableSearchBar placeholderText="Enter Marketing Airline Code" />
              </div>
              <div className="card-body">
                <CodeShareBlockTable
                  data={allCodeShareBlockData}
                  dataLoading={allCodeShareBlockDataIsLoading}
                  page={page}
                  size={size}
                  refetch={refetch}
                  codeShareBlockId={codeShareBlockId}
                  setCodeShareBlockId={setCodeShareBlockId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
}

export default CodeShareBlock;
