import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import EmptyAreaController from '../../common/components/FormComponents/EmptyAreaController';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import CustomLoader from '../../flight/components/SharedLayouts/CustomLoader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import HeroBannerTable from '../components/AdminPanel/HeroBannerTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const HeroBanner = () => {
  const inputFormRef = useRef(null);
  const [heroBannerId, setHeroBannerId] = useState('');
  const { page, size } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const HeroBannerImageUrlWidthForWeb =
    ImageConfiguration?.HeroBannerImageUrlWidthForWeb;
  const HeroBannerImageUrlHeightForWeb =
    ImageConfiguration?.HeroBannerImageUrlHeightForWeb;
  const HeroBannerImageUrlWidthForMobile =
    ImageConfiguration?.HeroBannerImageUrlWidthForMobile;
  const HeroBannerImageUrlHeightForMobile =
    ImageConfiguration?.HeroBannerImageUrlHeightForMobile;

  // get all platform types
  const { data: { data: platformTypes = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForPlatformTypes'
  ]);

  //getting all data
  const {
    data: heroBannerData = {},
    isLoading: heroBannerDataLoading,
    refetch
  } = useQuery(['/api/HeroBanner/GetAll'], {
    onError: (error) => handleOnErrorValidationMessage(error)
  });

  //getting single country data
  const { refetch: singleRefetch } = useQuery(
    [`/api/HeroBanner/Get/${heroBannerId}`],
    {
      enabled: !!heroBannerId,
      onSuccess: ({ data = {} }) => {
        reset();
        setFormValues(data);
      },
      onError: (response) => {
        setHeroBannerId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // POST Request
  const { isLoading: addHeroBannerLoading, mutate: addHeroBannerMutate } =
    useAdminPanelCreate({
      endpoint: '/api/HeroBanner/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });
  // PUT Request
  const { isLoading: heroBannerUpdateLoading, mutate: heroBannerUpdateMutate } =
    useAdminPanelUpdate({
      endpoint: '/api/HeroBanner/Update',
      isMultiPart: true,
      onSuccess: () => {
        setHeroBannerId('');
        refetch();
        reset();
      }
    });

  //hero banner create schema
  const heroBannerAddSchema = yup
    .object()
    .shape({
      headerText: yup
        .string()
        .trim()
        .required('Header text is required')
        .max(200, 'Header text should less than 200 characters'),
      subText: yup
        .string()
        .trim()
        .required('Header sub text is required')
        .max(200, 'Header sub text should less than 200 characters'),
      platformTypes: validateNumber().required('Choose a platform type'),
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .required('Image is required'),
      homeAdsImage: yup.lazy((value) => {
        if (value && typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .notRequired();
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  //hero banner update schema
  const heroBannerUpdateSchema = yup
    .object()
    .shape({
      headerText: yup.string().required('This field is required'),
      subText: yup.string().trim().required('This field is required'),
      platformTypes: validateNumber().required('Choose a platform type'),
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
      }),
      homeAdsImage: yup.lazy((value) => {
        if (value && typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .notRequired();
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // hook form
  const {
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    control,
    reset,
    watch
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      heroBannerId ? heroBannerUpdateSchema : heroBannerAddSchema
    )
  });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null,
      homeAdsImage:
        typeof data.homeAdsImage === 'object' ? data.homeAdsImage : null,
      isHomeAdsImageDeleted: !data.homeAdsImage
    };
    if (!heroBannerId) {
      addHeroBannerMutate(payload);
    } else {
      payload['id'] = heroBannerId;
      heroBannerUpdateMutate(payload);
    }
  };

  const setFormValues = (data) => {
    setValue('headerText', data?.headerText);
    setValue('subText', data?.subText);
    setValue('image', data?.imageUrl);
    setValue('homeAdsImage', data?.homeAdsUrl);
    setValue('platformTypes', data.platformTypes);

    setFocus('headerText');
  };

  const heroBannerUpdateHandler = (id) => {
    clearErrors();
    setHeroBannerId(id);
    setFocus('headerText');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const platformType = watch('platformTypes');

  const formInputs = [
    {
      name: 'headerText',
      label: 'Header Text',
      required: true
    },
    {
      name: 'subText',
      label: 'Header Sub Text',
      required: true
    },
    {
      name: 'platformTypes',
      label: 'Platform Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: platformTypes
      }
    },
    {
      controller: EmptyAreaController
    },
    {
      name: 'image',
      label: 'Hero Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `${platformType ? `(Recommended size: Width: ${platformType === 1 ? HeroBannerImageUrlWidthForWeb : HeroBannerImageUrlWidthForMobile}px X Height: ${platformType === 1 ? HeroBannerImageUrlHeightForWeb : HeroBannerImageUrlHeightForMobile}px)` : ''}`,
        aspectRatio: 6 / 2
      }
    },
    {
      name: 'homeAdsImage',
      label: 'Home Ads Image',
      required: false,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${HeroBannerImageUrlWidthForWeb}px X Height: ${HeroBannerImageUrlHeightForWeb}px)`,
        aspectRatio: 6 / 2
      }
    }
  ];

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Hero Banner"
        motherMenu="Configuration"
        pageContent="Hero Banner"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={!!heroBannerId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {heroBannerId ? 'Update' : 'Create'} Hero Banner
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
                      // isSingleColumn
                    />
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setHeroBannerId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={heroBannerId}
                      isLoading={
                        addHeroBannerLoading || heroBannerUpdateLoading
                      }
                      // isSingleColumn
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
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Hero Banner List</h4>
              </div>
              <div className="card-body">
                {heroBannerDataLoading ? (
                  <CustomLoader />
                ) : (
                  <HeroBannerTable
                    data={heroBannerData}
                    updateHandler={heroBannerUpdateHandler}
                    dataLoading={heroBannerDataLoading}
                    refetch={refetch}
                    clearErrors={clearErrors}
                    reset={reset}
                    size={size}
                    id={heroBannerId}
                    page={page}
                    setHeroBannerId={setHeroBannerId}
                  />
                )}
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
