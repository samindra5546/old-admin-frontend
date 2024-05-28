import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import ImageInputController from '../../../common/components/FormComponents/ImageInputController';
import RichTextEditorController from '../../../common/components/FormComponents/RichTextEditorController';
import SelectInputController from '../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import B2CServiceTable from '../../components/Features/B2CService/B2CServiceTable';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import { imageDimensionChecker } from '../../helpers/utilities';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';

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
    [
      `/api/B2CService/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting dropdown data
  const { data: { data: b2cServiceCode = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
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
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );

  //create schema
  let b2cServiceCodeData = b2cServiceCode?.map((item = {}) => `${item?.id}`);
  let platformTypeData = platformTypes?.map((item = {}) => `${item?.id}`);

  const b2c_service_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('B2C service name is required')
        .max(200, 'B2C service name should be less than 200 characters'),
      serviceCode: yup
        .mixed()
        .oneOf(b2cServiceCodeData ?? [], 'Choose a service')
        .required(),
      platformType: yup
        .mixed()
        .oneOf(platformTypeData ?? [], 'Choose a platform type')
        .required(),
      iconImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .test(
              'fileDimension',
              `Maximum size: Width: ${1024}px and Height: ${1024}px`,
              async (value) => {
                if (typeof value !== 'string') {
                  return await imageDimensionChecker(value, 1024, 1024);
                }
                return true;
              }
            )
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
            .test(
              'fileDimension',
              `Maximum size: Width: ${1024}px and Height: ${1024}px`,
              async (value) => {
                if (typeof value !== 'string') {
                  return await imageDimensionChecker(value, 1024, 1024);
                }
                return true;
              }
            )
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
            .test(
              'fileDimension',
              `Maximum size: Width: ${1024}px and Height: ${1024}px`,
              async (value) => {
                if (typeof value !== 'string') {
                  return await imageDimensionChecker(value, 1024, 1024);
                }
                return true;
              }
            )
            .required('Featured image is required');
        } else {
          return yup.string().required('This is required field');
        }
      })
    })
    .required();

  // ADD mutation
  const { mutate: b2cServiceAddMutate, isLoading: b2cServiceAddMutateLoading } =
    useFlightCreate({
      endpoint: '/api/B2CService/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // PUT mutation
  const { mutate: b2cServiceUpdateMutate, isLoading: b2cServiceUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/B2CService/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setB2cServiceId('');
      }
    });

  // submit form
  const { handleSubmit, setValue, setFocus, reset, watch, control } = useForm({
    mode: 'all',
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
          : null
    };

    const mutateFunction = b2cServiceId
      ? b2cServiceUpdateMutate
      : b2cServiceAddMutate;
    mutateFunction(payload);
  };

  // update handler
  const b2cServiceHandler = (data) => {
    setB2cServiceId(data?.id);
    reset();
    setValue('id', data.id);
    setValue('name', data.name);
    setValue('serviceCode', `${data.serviceCode}`);
    setValue('platformType', `${data.platformType}`);
    setValue('isFeatured', data.isFeatured);
    setValue('bannerImage', `${data.bannerPath}`);
    setValue('iconImage', `${data.iconPath}`);
    setValue('featuredIconImage', `${data.featuredIconPath}`);
    setValue('description', data.description);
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
      label: 'Platform Type',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: platformTypes
      }
    },
    {
      name: 'serviceCode',
      label: 'Service',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: b2cServiceCode
      }
    },

    {
      name: 'isFeatured',
      label: 'Featured Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes'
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {b2cServiceId ? 'Update' : 'Create'} B2C-Service
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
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
                        <div className="col-xl-9">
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">B2C-Service List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <B2CServiceTable
                data={allB2CService?.data}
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
        </div>
      </div>
    </Fragment>
  );
};

export default B2CService;
