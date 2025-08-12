import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useRef, useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useGetQuery,
  usePostMutation,
  usePutFormData
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import ImageDropzone from '../../../shared/components/ImageDropzone';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomAdvanceSelect,
  CustomConfirmationCheck,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import PointsOfInterest from '../point-of-interest';
import locationSetupSchema from './LocationSchema';
import LocationTagSorts from './LocationTagSorts';
import CustomLoading from '../../../shared/components/CustomLoading';

export const LocationSetup = () => {
  const { state } = useLocation();

  const { data: singleLocationData, refetch: singleLocationRefetch } =
    useGetQuery(['individual_location'], `/locations/${state}`, {
      onSuccess: (res) => {
        setInitialFormData(res);
        setCountryId(res?.country?.id);
      }
    });

  const navigate = useNavigate();
  const [locationSetupId, setLocationSetupId] = useState(null);
  const [countryId, setCountryId] = useState('');
  const [loadingState, setLoadingState] = useState({
    // locationContents: false,
    pointsOfInterestContents: false
  });
  const inputFormRef = useRef(null);
  const initialData = {
    locationName: '',
    locationCode: '',
    isActive: true,
    locationTagSorts: [{ tagIdentifierId: '', sortOrder: '' }],
    cityId: null,
    countryId: '',
    locationImage: null,
    pointsOfInterests: []
  };
  const [initialFormData, setInitialFormData] = useState(initialData);
  const [locationTagSorts, setLocationTagSorts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Location submit form
  const methods = useForm({
    mode: 'all',
    resolver: yupResolver(locationSetupSchema),
    defaultValues: initialFormData
  });

  const {
    setValue,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = methods;

  // location create mutation
  const { mutate: locationCreateMutate, isLoading: locationCreateLoading } =
    usePostMutation('/locations', {
      onSuccess: (res) => {
        setLocationSetupId(res?.data?.data?.id);
        setInitialFormData(res?.data?.data);
        setValue('locationCode', res?.data?.data?.code);
      }
    });

  // location update mutation
  const { mutate: locationUpdateMutate, isLoading: locationUpdateLoading } =
    usePutFormData({
      apiEndPoint: `/locations/${locationSetupId}`,
      options: {
        onSuccess: (res) => {
          singleLocationRefetch();
          setValue('locationCode', res?.data?.data?.code);
        }
      }
    });

  const { data: tagIdentifierResponse, refetch } = useGetQuery(
    ['tag_identifier'],
    `/tagIdentifiers/forLocation`
  );

  //country api
  const { data: countryResponse } = useGetQuery(
    ['country'],
    `/tourCountries/active`
  );

  //city api
  const {
    data: cityResponse,
    refetch: cityRefetch,
    isLoading: cityIsLoading
  } = useGetQuery([`city + ${countryId}`], `/tourCities/${countryId}`, {
    enabled: !!countryId,
    select: (res) =>
      res.map((item) => ({ label: item?.cityName, value: item?.id })),
    onSuccess: (res) => {
      if (!singleLocationData) return;

      setValue(
        'cityId',
        res?.find((i) => i.value === singleLocationData?.city.id)
      );
    }
  });

  const convertToFormData = async (poiImages, locationImage, jsonObject) => {
    const formData = new FormData();

    formData.append('request', JSON.stringify(jsonObject, null, 2));

    if (!!poiImages && Array.isArray(poiImages)) {
      poiImages.forEach((item) => {
        const fileInputName = 'files';
        if (item instanceof File) {
          formData.append(fileInputName, item);
        }
      });
    }

    if (locationImage instanceof File) {
      formData.append('locationImage', locationImage);
    }

    return formData;
  };

  const onSubmit = (data) => {
    // ensure pointsOfInterests is an array even if null
    const { pointsOfInterests = [] } = data;

    // safely handle the reduce operation with null check
    const poiImages = Array.isArray(pointsOfInterests)
      ? pointsOfInterests.reduce((acc, item) => {
          const content = item?.pointsOfInterestContents || [];
          return acc.concat(content.map((contentItem) => contentItem?.file));
        }, [])
      : [];

    const locationImage = data.locationImage?.file;

    delete data.locationTagSorts;
    delete data.locationImage;

    const filteredObject = {
      ...data,
      cityId: data?.cityId?.value
    };

    const sanitizedJsonObject = removeFilePropertiesFromJSON(filteredObject);

    convertToFormData(poiImages, locationImage, sanitizedJsonObject).then(
      (converted) => {
        if (locationSetupId) {
          locationUpdateMutate(converted);
        } else {
          locationCreateMutate(converted);
        }
      }
    );
  };

  const removeFilePropertiesFromJSON = (jsonData) => {
    const removeFileProperties = (item) => {
      const newItem = { ...item };
      for (const key in newItem) {
        if (key === 'file') {
          delete newItem[key];
        }
      }
      return newItem;
    };

    const removeFilePropertiesFromNestedJson = (item) => {
      const cleanedItem = { ...item };
      cleanedItem.pointsOfInterestContents =
        cleanedItem.pointsOfInterestContents.map(removeFileProperties);
      return cleanedItem;
    };

    const cleanedData = {
      pointsOfInterests:
        jsonData.pointsOfInterests?.map(removeFilePropertiesFromNestedJson) ||
        [], // fallback to empty array
      // locationImage: jsonData.locationImage
      //   ? removeFileProperties(jsonData.locationImage)
      //   : null,
      countryId: jsonData.countryId,
      cityId: jsonData.cityId,
      isActive: jsonData.isActive,
      weather: jsonData.weather,
      locationMapLink: jsonData.locationMapLink,
      longitude: jsonData.longitude,
      latitude: jsonData.latitude,
      localLanguage: jsonData.localLanguage,
      localCurrency: jsonData.localCurrency,
      description: jsonData.description,
      locationName: jsonData.locationName,
      locationTagSorts: jsonData.locationTagSorts,
      code: jsonData.locationCode
    };

    return cleanedData;
  };

  const pathToImageGenerate = async (path) => {
    try {
      const response = await fetch(path);
      const blob = await response?.blob();
      const urlObj = new URL(path);
      const fileName = urlObj.pathname.split('/').pop();
      const existingFile = new File([blob], fileName);
      return existingFile;
    } catch (error) {
      throw new Error('Image Loading Failed', error);
    }
  };

  const setBasicFormValues = (data) => {
    setValue('locationName', data.locationName);
    setValue('locationCode', data.code);
    setValue('description', data.description);
    setValue('latitude', data.latitude);
    setValue('longitude', data.longitude);
    setValue('locationMapLink', data.locationMapLink);
    setValue('localCurrency', data.localCurrency);
    setValue('localLanguage', data.localLanguage);
    setValue('weather', data.weather);
    setValue('isActive', data.isActive);
    setValue('countryId', data?.country?.id);
  };

  const handlePointsOfInterest = async (pointsOfInterests) => {
    if (!Array.isArray(pointsOfInterests) || pointsOfInterests.length === 0)
      return []; // return empty array instead of null

    const poiPromises = pointsOfInterests.map(async (item) => {
      const _data = {
        poiName: item.poiName,
        description: item.description,
        isActive: item.isActive,
        id: item.id
      };

      if (
        item.pointsOfInterestContents &&
        Array.isArray(item.pointsOfInterestContents)
      ) {
        const contents = item.pointsOfInterestContents.map(async (content) => {
          const _file = await pathToImageGenerate(content?.path);
          return {
            ...content,
            file: _file,
            path: _file?.name
          };
        });
        const _contents = await Promise.all(contents);

        if (_contents.length > 0) {
          _data.pointsOfInterestContents = _contents;
        }
      }
      return _data;
    });

    return await Promise.all(poiPromises);
  };

  const updateHandler = async (data) => {
    try {
      setIsLoading(true);
      // update states
      setLocationSetupId(data.id);
      setCountryId(data?.country?.id);

      setBasicFormValues(data);

      if (data?.path) {
        const existingFile = await pathToImageGenerate(data?.path);
        setValue('locationImage.file', existingFile);
      }

      const transformedCity = {
        label: `${data?.city?.cityName}(${data?.city?.cityCode})`,
        value: data.city.id
      };
      setValue('cityId', transformedCity);

      if (data.locationTagSorts && Array.isArray(data.locationTagSorts)) {
        setLocationTagSorts(data.locationTagSorts);
      }

      const pointsOfInterest = await handlePointsOfInterest(
        data.pointsOfInterests
      );

      setValue('pointsOfInterests', pointsOfInterest);
    } catch (error) {
      console.error('Error updating location:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCountryChange = (e, handler) => {
    setCountryId(e.target.value);
    setValue('cityId', '');
    handler(e);
  };

  useEffect(() => {
    if (singleLocationData) {
      updateHandler(singleLocationData);
    }
  }, [singleLocationData, tagIdentifierResponse, countryResponse]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'pointsOfInterests'
  });

  if (isLoading)
    return (
      <div className="w-100 h-100 min-vh-100 d-flex justify-content-center align-items-center">
        <CustomLoading />
      </div>
    );

  return (
    <>
      <PageTitle
        activeMenu={'Location List / Location Setup'}
        motherMenu="Location"
      />

      <div className="d-flex justify-content-end align-items-center p-1">
        <CreateOrBackToList path="/location-list" type={'list'} />
      </div>

      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            e.target.tagName !== 'TEXTAREA' &&
            e.preventDefault()
          }>
          <div ref={inputFormRef} />

          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <AppCardHeader
                  title={`${locationSetupId ? 'Update' : 'Create'} Location Info`}
                />

                <div className="card-body">
                  <div className="form-validation">
                    {/* <div className="form-group mb-3 row col-lg-8">
                    <CustomInput
                      isRequired
                      position="3/9"
                      name="locationName"
                      control={control}
                      label="Location Name"
                      placeholder="Enter location name"
                      handleChange={handleCountryChange}
                    />
                  </div> */}

                    <div className="row col-lg-12">
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            isRequired
                            position="4/8"
                            name="locationName"
                            control={control}
                            label="Location Name"
                            placeholder="Enter location name"
                            handleChange={handleCountryChange}
                          />
                        </div>
                      </div>

                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            isRequired
                            position="4/8"
                            name="locationCode"
                            control={control}
                            label="Location Code"
                            placeholder="Enter location code"
                            // handleChange={handleCountryChange}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="form-group mb-3 row col-lg-12">
                        <CustomInput
                          position="2/10"
                          isMultiline
                          name="description"
                          control={control}
                          label="Description"
                          placeholder="Write Location description here"
                          handleChange={handleCountryChange}
                        />
                      </div>

                      <div className="row col-lg-12">
                        <div className="col-lg-6">
                          <div className="form-group mb-3 row">
                            <CustomSelect
                              isRequired
                              name="countryId"
                              control={control}
                              label="Location Country"
                              placeholder="Select Country"
                              options={
                                countryResponse?.length > 0
                                  ? countryResponse?.map((item) => ({
                                      label: item?.name,
                                      value: item?.id
                                    }))
                                  : []
                              }
                              handleChange={handleCountryChange}
                            />
                          </div>
                        </div>
                        <div className="col-lg-6">
                          <div className="form-group mb-3 row">
                            <CustomAdvanceSelect
                              isRequired
                              control={control}
                              name="cityId"
                              label="City"
                              options={cityResponse}
                              placeholder="Select A City"
                              // inlineLabel={false}

                              // conditions={{
                              //   getOptionLabel: (option) => option?.label,
                              //   getOptionValue: (option) => option?.value,
                              //   isClearable: true
                              // }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="row col-lg-12">
                        <div className="col-xl-6">
                          <div className="form-group mb-3 row">
                            <CustomInput
                              name="localLanguage"
                              control={control}
                              label="Language"
                              placeholder="Enter Local Language"
                            />
                          </div>
                        </div>
                        <div className="col-xl-6">
                          <div className="form-group mb-3 row">
                            <CustomInput
                              name="weather"
                              control={control}
                              label="Weather Information"
                              placeholder="Enter Weather Information"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="row col-lg-12">
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            name="latitude"
                            control={control}
                            label="Latitude"
                            placeholder="Enter Latitude"
                          />
                        </div>
                      </div>
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            name="longitude"
                            control={control}
                            label="Longitude"
                            placeholder="Enter Longitude"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="row col-lg-12">
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            isRequired
                            name="locationMapLink"
                            control={control}
                            label="Location Map Link"
                            placeholder="Enter Map Link"
                          />
                        </div>
                      </div>
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            name="localCurrency"
                            control={control}
                            label="Local Currency"
                            placeholder="Enter Local Currency"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="row">
                      <div className="row col-lg-6">
                        <div className="col-lg-4">
                          <FormLabel required={true} title="Location Image" />
                        </div>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            aspectRatioInfo={'16/9'}
                            registerName={`locationImage.file`}
                            setValue={setValue}
                            accept={{
                              'image/jpeg': [],
                              'image/png': [],
                              'image/webp': [],
                              'image/svg': ['.svg']
                            }}
                            filePathName={`locationImage.path`}
                            widthInfo={'300px'}
                          />
                        </div>
                      </div>
                      <div className="row col-lg-6 mx-1">
                        <CustomConfirmationCheck
                          label="Status"
                          name="isActive"
                          type="switch"
                          control={control}
                          inlineLabel={true}
                          // hideLabel={true}
                          isSwitchSingleItem={true}
                          defaultValue={true}
                          options={[
                            { label: 'Active', value: true },
                            { label: 'Inactive', value: false }
                          ]}
                          fieldName="location"
                        />
                      </div>
                    </div>

                    <div
                      className={`row border border-1 rounded pb-0 pt-2 ${
                        locationTagSorts.length > 0 ? '' : 'd-none'
                      }`}>
                      <LocationTagSorts
                        locationTagSorts={locationTagSorts}
                        tagIdentifierResponse={tagIdentifierResponse}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div ref={inputFormRef} />

          <div className="card">
            <AppCardHeader
              className="border"
              title={`${locationSetupId ? 'Update' : 'Create'} Point of Interest`}
            />

            <div className="form-group mb-3 row mt-2">
              <PointsOfInterest
                control={control}
                fields={fields}
                append={append}
                remove={remove}
              />
            </div>
          </div>

          <div className="form-group mb-3 row gap-2">
            <div className="col-lg-8 ms-auto d-flex justify-content-end gap-1">
              <CustomSubmit
                isUpdateMood={locationSetupId}
                isLoading={locationCreateLoading || locationUpdateLoading}
                onReset={() => {
                  updateHandler(initialFormData);
                  if (!locationSetupId) {
                    reset(initialData);
                  }
                }}
                disableButton={Object.keys(errors).length > 0}
                onUpdate={() => {
                  navigate('/location-list');
                }}
              />
            </div>
          </div>
        </form>
      </FormProvider>
    </>
  );
};
