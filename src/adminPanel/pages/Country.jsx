import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import CountryTable from '../components/AdminPanel/CountryTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Country = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [countryId, setCountryId] = useState(null);

  //getting country data
  const {
    refetch,
    isLoading: countryDataLoading,
    data: { data: countryData = {} } = {}
  } = useQuery(
    [
      `/api/Country/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting single country data
  const { refetch: singleRefetch } = useQuery(
    [`/api/Country/Get/${countryId}`],
    {
      enabled: !!countryId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setCountryId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addCountryMutation, isLoading: addCountryLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Country/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateCountryMutation, isLoading: updateCountryLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Country/Update',
      onSuccess: () => {
        setCountryId(null);
        refetch();
        reset();
      }
    });

  // Country validation schema
  const countrySchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .required('Country Name is required')
        .max(200, 'Country Name should not be more than 200 characters')
        .matches(
          /^[a-zA-Z\s]+$/,
          'Country Name should not contain special characters or numbers'
        ),
      nationality: yup
        .string()
        .trim()
        .required('Country nationality is required')
        .max(200, 'Country nationality should not be more than 200 characters')
        .matches(
          /^[a-zA-Z\s]+$/,
          'Country nationality should not contain special characters or numbers'
        ),
      shortCode: yup
        .string()
        .trim()
        .required('Country code is required')
        .max(5, 'Country code should not be more than 5 characters')
        .min(1, 'Country code should not be more than 5 characters')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(countrySchema)
  });

  const formSubmitHandler = (data) => {
    if (!countryId) {
      addCountryMutation({ ...data });
    } else {
      updateCountryMutation({
        id: countryId,
        ...data
      });
    }
  };

  const setFormValues = (data) => {
    setValue('name', data?.name);
    setValue('shortCode', data?.shortCode);
    setValue('nationality', data?.nationality);
  };

  const selectForUpdateHandler = (id) => {
    setCountryId(id);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  const inputFields = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'shortCode',
      label: 'Short Code',
      required: true
    },
    {
      name: 'nationality',
      label: 'Nationality',
      required: true
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Country" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={countryId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {countryId ? 'Update' : 'Create'} Country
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
                      isSingleColumn
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={addCountryLoading || updateCountryLoading}
                      onFormReset={() => {
                        reset();
                        setCountryId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!countryId}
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
              <h4 className="card-title">Country List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CountryTable
                data={countryData}
                dataLoading={countryDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={selectForUpdateHandler}
                refetch={refetch}
                id={countryId}
                setId={setCountryId}
                reset={reset}
                setCountryId={setCountryId}
              />
            </div>
          </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default Country;
