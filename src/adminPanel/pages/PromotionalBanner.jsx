import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';

const PromotionalBanner = () => {
  const { ImageConfiguration = {} } = useConfigurationContext();
  const PromotionalBannerImageUrlWidth =
    ImageConfiguration?.PromotionalBannerImageUrlWidth;

  const promotionalBannerSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .matches(
          /^[a-zA-Z\s]+$/,
          'Banner name must contain only letters and spaces'
        )
        .required('This field is required'),
      contentUrl: yup
        .string()
        .url('This must be a valid url')
        .required('This field is required'),
      image: yup.mixed().required('This field is required'),

      // Do not remove this

      // .test('fileSize', 'Maximum file size 2MB', (value) => {
      //   if (typeof value !== 'string') {
      //     return value?.size <= 2 * 1024 * 1024;
      //   }
      //   return true;
      // }),
      // .test(
      //   'fileDimension',
      //   `Maximum size: Width: ${1024}px and Height: ${1024}px`,
      //   async (value) => {
      //     if (typeof value !== 'string') {
      //       return await imageDimensionChecker(value, 1024, 1024);
      //     }
      //     return true;
      //   }
      // ),
      isActive: yup.boolean().required('This field is required')
    })
    .required();

  const { control, handleSubmit, setValue, reset } = useValidatedForm(
    promotionalBannerSchema
  );

  const formInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'contentUrl',
      label: 'Content URL',
      required: true
    },
    {
      name: 'image',
      label: 'Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Max Width: ${PromotionalBannerImageUrlWidth}px)`,
        aspectRatio: 4 / 3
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

  const setFormValues = (data) => {
    reset();
    setValue('name', data?.name);
    setValue('contentUrl', data?.contentUrl);
    setValue('image', data?.imageUrl);
    setValue('isActive', data?.isActive);
  };

  const {
    data: { data: currentBanner } = {},
    refetch: refetchCurrentBanner,
    isLoading: currentBannerLoading
  } = useQuery(['/api/PromotionalBanner/GetCurrentItem'], {
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    onError: (error) => handleOnErrorValidationMessage(error)
  });

  useEffect(() => {
    if (currentBanner) {
      setFormValues(currentBanner);
    }
  }, [currentBanner]);

  const {
    mutate: updateBannerMutation,
    isLoading: updateBannerMutationLoading
  } = useAdminPanelCreate({
    endpoint: '/api/PromotionalBanner/AddUpdate',
    isMultiPart: true,
    onSuccess: () => {
      refetchCurrentBanner();
    }
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };

    updateBannerMutation(payload);
  };

  return (
    <div>
      <PageTitle activeMenu="Promotional Banner" motherMenu="Configuration" />
      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Promotional Banner</h4>
          </div>
          <div className="card-body">
            {currentBannerLoading ? (
              <CustomLoading fullscreen={false} />
            ) : (
              <div className="form-validation">
                <form onSubmit={handleSubmit(handleFormSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <PermissionWrapper componentCode={AdminComponentCode.Add}>
                    <SimpleFormActions
                      onFormReset={() => setFormValues(currentBanner)}
                      isLoading={updateBannerMutationLoading}
                    />
                  </PermissionWrapper>
                </form>
              </div>
            )}
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default PromotionalBanner;
