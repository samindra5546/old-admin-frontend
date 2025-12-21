import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import flightAPI from '../../flight/helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import HotDealsTable from '../components/AdminPanel/HotDealsTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const HotDeals = () => {
  const [hotDealsId, setHotDealsId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const HotDealImageWidth = ImageConfiguration?.HotDealImageWidth;
  const HotDealImageWidthHeight = ImageConfiguration?.HotDealImageWidthHeight;

  const {
    isLoading: allHotDealsLoading,
    refetch,
    data: allHotDeals
  } = useQuery([`/api/HotDeal/GetAll`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    }
  });

  //getting platform types
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],
    {
      cacheTime: 0,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );
  //getting b2c service code
  const { data: { data: serviceCodes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],
    {
      cacheTime: 0,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );
  const { data: { data: { data: otherPlatformTypes = [] } = {} } = {} } =
    useQuery(['other-platforms'], () =>
      flightAPI.get('/api/CommonDropdown/DropdownForOtherPlatformTypes')
    );

  const hotdeals_base_schema = yup.object({
    name: yup
      .string()
      .trim()
      .required('Hot Deals name is required')
      .max(200, 'Hot Deals name should be less than 200 characters'),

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

  //hot deals create schema
  const hotdeals_create_schema = hotdeals_base_schema
    .shape({
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .required('Image is required')
    })
    .required();

  const hotdeals_update_schema = hotdeals_base_schema
    .shape({
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return (
            yup
              .mixed()
              .test('fileSize', 'Maximum file size 2MB', (value) => {
                return value?.size <= 2 * 1024 * 1024;
              })
              // .test(
              //   'fileDimension',
              //   `Maximum size: Width: ${1024}px and Height: ${1024}px`,
              //   async (value) => {
              //     if (typeof value !== 'string') {
              //       return await imageDimensionChecker(value, 1024, 1024);
              //     }
              //     return true;
              //   }
              // )
              .required('Image is required')
          );
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  //getting Single Data
  const { refetch: hotDealsSingleRefetch } = useQuery(
    [`/api/HotDeal/Get/${hotDealsId}`],
    {
      enabled: !!hotDealsId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        hotDealsUpdateHandler(data);
      },
      onError: (response) => {
        setHotDealsId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // hot deals create mutation
  const { mutate: hotDealsAddMutate, isLoading: hotDealsLoading } =
    useAdminPanelCreate({
      endpoint: '/api/HotDeal/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // hot deals update mutation
  const { mutate: hotDealsUpdateMutate, isLoading: hotDealsUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/HotDeal/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setHotDealsId('');
      }
    });

  // hot deals submit form
  const {
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    watch,
    control
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      hotDealsId ? hotdeals_update_schema : hotdeals_create_schema
    ),
    defaultValues: {
      isBusinessClassAllowed: false
    }
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };

    if (hotDealsId) {
      payload.id = hotDealsId;
      hotDealsUpdateMutate(payload);
    } else {
      hotDealsAddMutate(payload);
    }
  };
  
  // hot deals update handler
  const hotDealsUpdateHandler = (data) => {
    setHotDealsId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('description', data.description);
    setValue('resourcePath', data.resourcePath);
    setValue('externalLink', data.externalLink);
    setValue('image', data.imageUrl);
    setValue('platformType', data.platformType);
    setValue('otherPlatformType', data.otherPlatformType);
    setValue('serviceCode', data.serviceCode);
    setValue('isTrending', data.isTrending);
    setValue('isActive', data.isActive);
    setValue('isBusinessClassAllowed', data.isBusinessClassAllowed);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'platformType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: platformTypes
      }
    },
    {
      name: 'otherPlatformType',
      controller: ReactSelectInputController,
      inputProps: {
        options: otherPlatformTypes,
        isClearable: true
      }
    },
    {
      name: 'serviceCode',
      label: 'Service',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceCodes
      }
    },
    {
      name: 'resourcePath',
      label: 'Blog Resource Path'
    },
    {
      name: 'externalLink'
    },
    {
      name: 'image',
      label: 'Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${HotDealImageWidth}px X Height: ${HotDealImageWidthHeight}px)`,
        aspectRatio: 7 / 2
      }
    },
    {
      name: 'description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'isTrending',
      label: 'Is Trending',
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
    },
    {
      name: 'isBusinessClassAllowed',
      label: 'Business Class',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      },
      hidden: watch('serviceCode') !== 1
    }
  ];

  const filteredFormInputs = formInputs.filter((input) => !input.hidden);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Hot Deals"
        motherMenu="Features"
        pageContent="Hot Deals"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {hotDealsId ? 'Update' : 'Create'} Hot Deals
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={filteredFormInputs}
                    />
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setHotDealsId('');
                      }}
                      onUpdateReset={() => hotDealsSingleRefetch()}
                      isUpdating={hotDealsId}
                      isLoading={hotDealsLoading || hotDealsUpdateLoading}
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
                <h4 className="card-title">Hot Deals List</h4>
              </div>
              <div className="card-body">
                <HotDealsTable
                  data={allHotDeals}
                  dataLoading={allHotDealsLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  setId={setHotDealsId}
                  id={hotDealsId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default HotDeals;
