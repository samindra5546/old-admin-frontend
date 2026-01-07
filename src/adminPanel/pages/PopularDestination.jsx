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
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const PopularDestination = () => {
  const { airlineId } = useParams();
  const [destinationId, setDestinationId] = useState(null);
  const inputFormRef = useRef(null);
  const { ImageConfiguration = {} } = useConfigurationContext();

  const DestinationImageWidth = ImageConfiguration?.HotDealImageWidth;
  const DestinationImageWidthHeight =
    ImageConfiguration?.HotDealImageWidthHeight;

  const {
    isLoading: allDataLoading,
    refetch,
    data: allData
  } = useQuery([`/api/PopularDestination/GetAll/${airlineId}`]);

  const { data: { data: airlines = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForAirlines`],
    {
      cacheTime: 0,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  const baseSchema = yup.object({
    name: yup
      .string()
      .trim()
      .required('Popular Destination name is required')
      .max(200, 'Popular Destination name should be less than 200 characters'),

    description: yup
      .string()
      .trim()
      .required('Description is required')
      .max(200, 'Max character limit is 200'),
    platformType: validateNumber().required('Choose a platform type'),
    serviceCode: validateNumber().required('Choose a service'),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired()
  });

  //Popular Destination create schema
  const addSchema = baseSchema
    .shape({
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .required('Image is required')
    })
    .required();

  const updateSchema = baseSchema
    .shape({
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  const { refetch: singleRefetch } = useQuery(
    [`/api/PopularDestination/Get/${destinationId}`],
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
    endpoint: '/api/PopularDestination/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  const { mutate: updateMutate, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/PopularDestination/Update',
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
    resolver: yupResolver(destinationId ? updateSchema : addSchema),
    defaultValues: {
      isBusinessClassAllowed: false
    }
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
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

    setFocus('airlineId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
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
      name: 'destination',
      required: true
    },
    {
      name: 'price',
      required: true,
      inputProps: {
        type: 'number'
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
      name: 'heroImage',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${DestinationImageWidth}px X Height: ${DestinationImageWidthHeight}px)`,
        aspectRatio: 7 / 2
      }
    },
    {
      name: 'destinationImage',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${DestinationImageWidth}px X Height: ${DestinationImageWidthHeight}px)`,
        aspectRatio: 7 / 2
      }
    }
  ];

  const tableColumns = [
    {
      field: 'airlineName'
    },
    {
      field: 'destination'
    },
    {
      field: 'price'
    },
    {
      field: 'heroImage',
      renderCell: (row) =>
        row?.heroImageUrl ? (
          <img src={row.heroImageUrl} alt="Hero Image" width={100} />
        ) : (
          'N/A'
        )
    },
    {
      field: 'destinationImage',
      renderCell: (row) =>
        row?.destinationImageUrl ? (
          <img
            src={row.destinationImageUrl}
            alt="Destination Image"
            width={100}
          />
        ) : (
          'N/A'
        )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Popular Destination"
        motherMenu="Features"
        pageContent="Popular Destination"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {destinationId ? 'Update' : 'Create'} Popular Destination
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
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Popular Destination List</h4>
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

export default PopularDestination;
