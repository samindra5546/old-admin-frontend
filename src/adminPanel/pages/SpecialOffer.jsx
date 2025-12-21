import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import SpecialOffersTable from '../components/AdminPanel/SpecialOffersTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const SpecialOffers = () => {
  const [specialOffersId, setSpecialOffersId] = useState('');
  const inputFormRef = useRef(null);
  const { ImageConfiguration = {} } = useConfigurationContext();

  const SpecialOfferImageWidth = ImageConfiguration?.SpecialOfferImageWidth;
  const SpecialOfferImageHeight = ImageConfiguration?.SpecialOfferImageHeight;

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const {
    isLoading: allSpecialOffersLoading,
    refetch,
    data: allSpecialOffers
  } = useQuery(
    [
      `/api/SpecialOffer/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting plaform types
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],

    {
      cacheTime: 0,
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //getting b2c service code
  const { data: { data: serviceCodes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],
    {
      cacheTime: 0,
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //Special Offers create schema
  let platformTypesData = platformTypes?.map((item = {}) => `${item?.id}`);
  let serviceCodesData = serviceCodes?.map((item = {}) => `${item?.id}`);
  const specialoffers_create_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Special Offers name is required')
        .max(200, 'Special Offers name should be less than 200 characters'),
      description: yup
        .string()
        .trim()
        .max(5000, 'Max character limit is 5000')
        .required('Description is required'),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], 'Choose a platform type')
        .required(),
      serviceCode: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], 'Choose a service code')
        .required(),
      resourcePath: yup
        .string()
        .required('Blog resource Path required')
        .max(2000, 'Blog Resource Path should be less than 2000 characters'),
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .required('Image is required')
    })
    .required();
  const specialoffers_update_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Special Offers name is required')
        .max(200, 'Special Offers name should be less than 200 characters'),
      description: yup
        .string()
        .trim()
        .max(5000, 'Max character limit is 5000')
        .required('Description is required'),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], 'Choose a platform type')
        .required(),
      serviceCode: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], 'Choose a service code')
        .required(),
      resourcePath: yup
        .string()
        .required('Blog resource Path required')
        .max(2000, 'Blog Resource Path should be less than 2000 characters'),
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

  //getting Single Data
  const { refetch: specialOffersSingleRefetch } = useQuery(
    [`/api/SpecialOffer/Get/${specialOffersId}`],

    {
      enabled: !!specialOffersId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        specialOffersUpdateHandler(data);
      },
      onError: (response) => {
        setSpecialOffersId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // special offers create mutation
  const { mutate: specialOffersAddMutate, isLoading: specialOffersLoading } =
    useAdminPanelCreate({
      endpoint: '/api/SpecialOffer/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // special offers update mutation
  const {
    mutate: specialOffersUpdateMutate,
    isLoading: specialOffersUpdateLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/SpecialOffer/Update',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setSpecialOffersId('');
    }
  });

  // special offers submit form
  const { handleSubmit, setValue, setFocus, reset, clearErrors, control } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(
        specialOffersId
          ? specialoffers_update_schema
          : specialoffers_create_schema
      )
    });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };
    if (specialOffersId) {
      payload.id = specialOffersId;
      specialOffersUpdateMutate(payload);
    } else {
      specialOffersAddMutate(payload);
    }
  };

  // special offers update handler
  const specialOffersUpdateHandler = (data) => {
    setSpecialOffersId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('description', data.description);
    setValue('resourcePath', data.resourcePath);
    setValue('image', data.imageUrl);
    setValue('platformType', data.platformType);
    setValue('serviceCode', data.serviceCode);
    setValue('isTrending', data.isTrending);
    setValue('isActive', data.isActive);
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
      name: 'isTrending',
      label: 'Is Trending',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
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
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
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
      label: 'Blog Resource Path',
      type: 'url',
      required: true
    },
    {
      name: 'image',
      label: 'Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${SpecialOfferImageWidth}px X Height: ${SpecialOfferImageHeight}px)`,
        aspectRatio: 6 / 2
      }
    },
    {
      name: 'description',
      label: 'Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Special Offers"
        motherMenu="Features"
        pageContent="Special Offers"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {specialOffersId ? 'Update' : 'Create'} Special Offers
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />

                  <SimpleFormActions
                    onFormReset={() => {
                      reset();
                      setSpecialOffersId('');
                    }}
                    onUpdateReset={() => specialOffersSingleRefetch()}
                    isUpdating={specialOffersId}
                    isLoading={
                      specialOffersLoading || specialOffersUpdateLoading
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
              <h4 className="card-title">Special Offers List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SpecialOffersTable
                data={allSpecialOffers?.data}
                dataLoading={allSpecialOffersLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                id={specialOffersId}
                setId={setSpecialOffersId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialOffers;
