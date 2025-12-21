import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import B2CServiceTable from '../components/AdminPanel/B2CServiceTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const B2CService = () => {
  const [b2cServiceId, setB2cServiceId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const { ImageConfiguration = {} } = useConfigurationContext();

  const B2CServiceIconUrlImageUrlWidth =
    ImageConfiguration?.B2CServiceIconUrlImageUrlWidth;
  const B2CServiceIconUrlImageUrlHeight =
    ImageConfiguration?.B2CServiceIconUrlImageUrlHeight;
  const B2CServiceBannerImageUrlWidth =
    ImageConfiguration?.B2CServiceBannerImageUrlWidth;
  const B2CServiceBannerImageUrlHeight =
    ImageConfiguration?.B2CServiceBannerImageUrlHeight;
  const B2CServiceFeaturedImageUrlWidth =
    ImageConfiguration?.B2CServiceFeaturedImageUrlWidth;
  const B2CServiceFeaturedImageUrlHeight =
    ImageConfiguration?.B2CServiceFeaturedImageUrlHeight;

  // getting B2CService data
  const {
    isLoading: allB2CServiceLoading,
    refetch,
    data: allB2CService = {}
  } = useQuery(
    [`/api/B2CService/GetAll?Name=${searchParam}`],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting dropdown data
  const { data: { data: b2cServiceCode = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],

    {
      cacheTime: 0,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting dropdown data
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );
  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/B2CService/Get/${b2cServiceId}`],

    {
      enabled: !!b2cServiceId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        b2cServiceHandler(data);
      },
      onError: (response) => {
        setB2cServiceId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  function isRequiredActiveFeatureIcon(value, schema) {
    return parseInt(value?.[0]) === 1
      ? schema.required('Active Feature Image Icon is required')
      : schema.notRequired();
  }

  const b2c_service_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('B2C service name is required')
        .max(200, 'B2C service name should be less than 200 characters'),
      serviceCode: validateNumber().required('Service code is required'),
      platformType: validateNumber().required('Platform type is required'),
      iconImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Icon is required');
        } else {
          return yup.string().required('This is required field');
        }
      }),
      bannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Banner image is required');
        } else {
          return yup.string().required('This is required field');
        }
      }),
      featuredIconImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Featured image is required');
        } else {
          return yup.string().required('This is required field');
        }
      }),
      activeFeaturedIconImage: yup.lazy((value) => {
        if (value && typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .when('platformType', (value, schema) =>
              isRequiredActiveFeatureIcon(value, schema)
            );
        } else {
          return yup
            .string()
            .when('platformType', (value, schema) =>
              isRequiredActiveFeatureIcon(value, schema)
            );
        }
      })
    })
    .required();

  // ADD mutation
  const { mutate: b2cServiceAddMutate, isLoading: b2cServiceAddMutateLoading } =
    useAdminPanelCreate({
      endpoint: '/api/B2CService/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // PUT mutation
  const { mutate: b2cServiceUpdateMutate, isLoading: b2cServiceUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/B2CService/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setB2cServiceId('');
      }
    });

  // submit form
  const { handleSubmit, setValue, setFocus, reset, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(b2c_service_schema)
  });

  // on submit
  const onSubmit = (data) => {
    const payload = {
      ...data,
      iconImage: typeof data.iconImage === 'object' ? data.iconImage : null,
      bannerImage:
        typeof data.bannerImage === 'object' ? data.bannerImage : null,
      featuredIconImage:
        typeof data.featuredIconImage === 'object'
          ? data.featuredIconImage
          : null,
      activeFeaturedIconImage:
        typeof data.activeFeaturedIconImage === 'object'
          ? data.activeFeaturedIconImage
          : null,
      isactiveFeaturedIconDeleted: !data.activeFeaturedIconImage
    };

    if (b2cServiceId) {
      payload.id = b2cServiceId;
      b2cServiceUpdateMutate(payload);
    } else {
      b2cServiceAddMutate(payload);
    }
  };

  // update handler
  const b2cServiceHandler = (data) => {
    setB2cServiceId(data?.id);
    reset();
    setValue('name', data.name);
    setValue('serviceCode', data.serviceCode);
    setValue('platformType', data.platformType);
    setValue('isFeatured', data.isFeatured);
    setValue('bannerImage', `${data.bannerPath}`);
    setValue('iconImage', `${data.iconPath}`);
    setValue('featuredIconImage', `${data.featuredIconPath}`);
    setValue('activeFeaturedIconImage', `${data?.activeFeaturedIconPath}`);
    setValue('description', data.description);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const selectedPlatformType = useWatch({
    name: 'platformType',
    control
  });

  const formInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'platformType',
      label: 'Platform Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: platformTypes
      }
    },
    {
      name: 'serviceCode',
      label: 'Service',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: b2cServiceCode
      }
    },

    {
      name: 'isFeatured',
      label: 'Featured Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'bannerImage',
      label: 'Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${B2CServiceBannerImageUrlWidth}px X Height: ${B2CServiceBannerImageUrlHeight}px)`
      }
    },
    {
      name: 'iconImage',
      label: 'Icon',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${B2CServiceIconUrlImageUrlWidth}px X Height: ${B2CServiceIconUrlImageUrlHeight}px)`
      }
    },
    {
      name: 'featuredIconImage',
      label: 'Featured Icon',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${B2CServiceFeaturedImageUrlWidth}px X Height: ${B2CServiceFeaturedImageUrlHeight}px)`
      }
    },
    {
      name: 'activeFeaturedIconImage',
      label: 'Active Featured Icon',
      required: parseInt(selectedPlatformType) === 1,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${B2CServiceFeaturedImageUrlWidth}px X Height: ${B2CServiceFeaturedImageUrlHeight}px)`
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="B2C Service"
        motherMenu="Features"
        pageContent="Features"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {b2cServiceId ? 'Update' : 'Create'} B2C-Service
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

                    <div className="row form-group">
                      <div className="col-xl-12">
                        {/* Description input */}
                        <div className="form-group mb-3 row">
                          <label
                            className="col-xl-2 col-form-label"
                            htmlFor="description">
                            Description
                          </label>
                          <div className="col-xl-9 ps-1">
                            <RichTextEditorController
                              control={control}
                              name="description"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setB2cServiceId('');
                      }}
                      onUpdateReset={() => singleDataRefetch()}
                      isUpdating={b2cServiceId}
                      isLoading={
                        b2cServiceAddMutateLoading || b2cServiceUpdateLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">B2C-Service List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <B2CServiceTable
                  data={allB2CService}
                  dataLoading={allB2CServiceLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  setId={setB2cServiceId}
                  refetch={refetch}
                  b2cServiceId={b2cServiceId}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default B2CService;
