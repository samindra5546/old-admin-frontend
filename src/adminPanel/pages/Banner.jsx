import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import BannerTable from '../components/AdminPanel/Banner/BannerTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Banner = () => {
  const { page, size, setPage, setSize } = useUrlPagination();
  const [bannerId, setBannerId] = useState('');
  const { ImageConfiguration = {} } = useConfigurationContext();

  const BannerImageUrlWidth = ImageConfiguration?.BannerImageUrlWidth;
  const BannerImageUrlHeight = ImageConfiguration?.BannerImageUrlHeight;

  //getting all Banners
  const {
    data: bannerData = {},
    isLoading: bannerDataLoading,
    refetch
  } = useQuery(['/api/Banner/GetAll']);

  //get by id
  const { refetch: singleRefetch } = useQuery([`/api/Banner/Get/${bannerId}`], {
    enabled: !!bannerId,
    onSuccess: ({ data }) => setFormValues(data),
    onError: (response) => {
      setBannerId('');
      handleOnErrorValidationMessage(response);
    }
  });

  //POST Add Banner
  const { isLoading: addBannerLoading, mutate: addBannerMutate } =
    useAdminPanelCreate({
      endpoint: '/api/Banner/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  //PUT Mutation
  const { isLoading: bannerUpdateLoading, mutate: bannerUpdateMutate } =
    useAdminPanelUpdate({
      endpoint: '/api/Banner/Update',
      isMultiPart: true,
      onSuccess: () => {
        setBannerId('');
        refetch();
        reset();
      }
    });

  //validation schema
  const bannerCreateSchema = yup.object().shape({
    name: yup
      .string()
      .matches(
        /^[a-zA-Z\s]+$/,
        'Banner name must contain only letters and spaces'
      )
      .required('This field is required'),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired(),
    image: yup
      .mixed()
      .test('fileSize', 'Maximum file size 2MB', (value) => {
        return value?.size <= 2 * 1024 * 1024;
      })
      .required('Image is required')
  });
  const bannerUpdateSchema = yup.object().shape({
    name: yup
      .string()
      .matches(
        /^[a-zA-Z\s]+$/,
        'Banner name must contain only letters and spaces'
      )
      .required('This field is required'),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired(),
    image: yup
      .mixed()
      .required('This field is required')
      .test('fileSize', 'Maximum file size 2MB', (value) => {
        if (typeof value !== 'string') {
          return value?.size <= 2 * 1024 * 1024;
        }
        return true;
      })
  });

  // hook form
  const { handleSubmit, setValue, setFocus, control, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(bannerId ? bannerUpdateSchema : bannerCreateSchema),
    defaultValues: {
      image: undefined
    }
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };

    if (bannerId) {
      payload.id = bannerId;
      bannerUpdateMutate(payload);
    } else {
      addBannerMutate(payload);
    }
  };
  const setFormValues = (data) => {
    reset();
    setBannerId(data?.id);

    setValue('name', data?.name);
    setValue('resourcePath', data?.resourcePath);
    setValue('externalLink', data?.externalLink);
    setValue('isActive', data?.isActive);
    setValue('image', data?.imageUrl);

    setFocus('name');
    scrollToForm();
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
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
      name: 'resourcePath',
      label: 'Blog Resource Path'
    },
    {
      name: 'externalLink'
    },
    {
      name: 'image',
      label: 'Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${BannerImageUrlWidth}px X Height: ${BannerImageUrlHeight}px)`,
        aspectRatio: 6 / 2
      }
    }
  ];

  return (
    <div>
      <PageTitle
        activeMenu="Banner"
        motherMenu="Promotion"
        pageContent="Banner"
      />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}
          isUpdating={!!bannerId}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {bannerId ? 'Update' : 'Create'} Banner
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(handleFormSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setBannerId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={bannerId}
                      isLoading={addBannerLoading || bannerUpdateLoading}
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
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Banner List</h4>
              </div>
              <div className="card-body">
                <BannerTable
                  data={bannerData}
                  dataLoading={bannerDataLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  setId={setBannerId}
                  id={bannerId}
                  reset={reset}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </div>
  );
};

export default Banner;
