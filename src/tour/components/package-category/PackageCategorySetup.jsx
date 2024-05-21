import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutFormData
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { PackageImageDropZone } from './PackageImageDropZone';

export const PackageCategorySetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const inputFormRef = useRef(null);
  const [packageCategoryId, setPackageCategoryId] = useState('');
  const [showCategoryList, setShowCategoryList] = useState(true);
  const [imagePath, setImagePath] = useState('');
  const [singlePackageCategory, setSinglePackageCategory] = useState({});
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all package categories
  const {
    data: allPackageCategory = {},
    isLoading: packageCategoryLoading,
    refetch
  } = useGetQuery(
    ['package_category_list', searchParam, page, size],
    `/packageCategories`,
    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalElements);
      }
    }
  );

  //POST Add Package Category
  const {
    mutate: addPackageCategoryMutate,
    isLoading: addPackageCategoryLoading
  } = usePostMutation(`/packageCategories`, {
    onSuccess: (response) => {
      refetch();
      setPackageCategoryId(response?.data?.data?.id);
      setSinglePackageCategory(response?.data?.data);
      setFormValues(response?.data?.data);
    }
  });

  //update  Package Category
  const {
    isLoading: packageCategoryUpdateLoading,
    mutate: packageCategoryUpdateMutate
  } = usePutFormData({
    apiEndPoint: `/packageCategories/${packageCategoryId}`,
    options: {
      onSuccess: (response) => {
        refetch();
        setPackageCategoryId(response?.data?.data?.id);
        setSinglePackageCategory(response?.data?.data);
        setFormValues(response?.data?.data);
      },
      onError: () => {
        setValue('image', imagePath);
      }
    }
  });

  //package category create schema
  const PackageCategorySchema = yup
    .object({
      categoryName: yup
        .string()
        .trim()
        .max(20, "Category Name shouldn't be greater than 20 characters")
        .required('Category name is required'),
      description: yup
        .string()
        .max(255, 'Category description must be less than 255 characters'),
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 6MB', (value) => {
          return value?.size <= 6000000;
        })
        .test(
          'fileDimension',
          'Image should be width 250px and height 250px',
          (value) => packageCategoryImageDimensionChecker(250, 250, value)
        )
        .required('Image is required')
    })
    .required();

  const packageCategoryUpdateSchema = yup
    .object()
    .shape({
      categoryName: yup.string().trim().required('Category name is required'),
      description: yup
        .string()
        .max(255, 'Category description must be less than 255 characters'),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 6MB', (value) => {
              return value?.size <= 6000000;
              //6000000
            })
            .test(
              'fileDimension',
              'Image should be width 250px and height 250px',
              async (value) =>
                await packageCategoryImageDimensionChecker(250, 250, value)
            )
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  const packageCategoryImageDimensionChecker = async (
    w = 0,
    h = 0,
    image = ''
  ) => {
    if (image) {
      let img = new Image();
      img.src = URL.createObjectURL(image);
      await img.decode();
      return img.width <= w && img.height <= h;
    }
  };

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    control,
    reset,
    watch,
    formState: { errors }
  } = useHookForm({
    schema: packageCategoryId
      ? packageCategoryUpdateSchema
      : PackageCategorySchema,
    defaultValues: {
      image: undefined,
      isActive: true,
      isApplicableForHajjUmrah: false
    }
  });

  const activeStatus = watch('isActive');
  const hajjUmrahStatus = watch('isApplicableForHajjUmrah');

  const handleFormSubmit = async (data) => {
    const { image, ...rest } = data;
    const formData = new FormData();
    formData.append('request', JSON.stringify(rest));
    setImagePath(data?.image);

    if (data?.image instanceof File) {
      formData.append('file', data?.image);
    } else {
      try {
        const response = await fetch(data?.image + '?' + new Date().getTime());
        const blob = await response.blob();
        const urlObj = new URL(data?.image);
        const fileName = urlObj.pathname.split('/').pop();
        const existingFile = new File([blob], fileName, {
          type: 'image/webp'
        });
        formData.append('file', existingFile);
        setValue('image', data?.image);
      } catch (error) {
        console.error('Error fetching the image:', error);
      }
    }

    if (!packageCategoryId) {
      // package category add mutation
      addPackageCategoryMutate(formData);
    } else {
      // package category update mutation
      packageCategoryUpdateMutate(formData);
    }
  };

  const setFormValues = (data) => {
    setValue('categoryName', data?.categoryName);
    setValue('description', data?.description);
    setValue('isApplicableForHajjUmrah', data?.isApplicableForHajjUmrah);
    setValue('isActive', data?.isActive);
    setValue('image', data?.iconPath);

    setFocus('categoryName');
  };

  const packageCategoryUpdateHandler = (data) => {
    setShowCategoryList(false);
    clearErrors();
    setPackageCategoryId(data?.id);
    setSinglePackageCategory(data);
    setFormValues(data);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  useEffect(() => {
    if (state) {
      packageCategoryUpdateHandler(state);
    }
  }, [state]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu={
          showCategoryList
            ? `Category List`
            : `Package Category List / Package Category Setup`
        }
        motherMenu="Policy"
        pageContent={
          showCategoryList
            ? `Category List`
            : `Package Category List / Package Category Setup`
        }
      />

      <div className="d-flex justify-content-end align-items-center p-1">
        <CreateOrBackToList
          path={'/package-category-list'}
          type={'list'}
          refetch={refetch}
        />
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <AppCardHeader
              title={`${packageCategoryId ? 'Update' : 'Create'} Package Category`}
            />

            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(handleFormSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* Banner name  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-category-name">
                          Category Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Type Category name"
                            {...register('categoryName')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.categoryName?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-category-description">
                          Category Description
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control"
                            rows="4"
                            placeholder="Message"
                            {...register('description')}></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isHajjUmrah">
                          Is Hajj/Umrah
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              role="switch"
                              className="form-check-input"
                              type="checkbox"
                              {...register('isApplicableForHajjUmrah')}
                              disabled={!!packageCategoryId}
                            />
                            <label
                              htmlFor="isHajjUmrah"
                              className="form-check-label">
                              {hajjUmrahStatus === true ? `Yes` : `No`}
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isApplicableForHajjUmrah?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              role="switch"
                              className="form-check-input"
                              type="checkbox"
                              {...register('isActive')}
                            />
                            <label
                              htmlFor="isActive"
                              className="form-check-label">
                              {activeStatus === true ? `Active` : `Inactive`}
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!packageCategoryId ? (
                            <button
                              type="submit"
                              className="btn btn-secondary"
                              disabled={addPackageCategoryLoading}>
                              {addPackageCategoryLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-secondary"
                              disabled={packageCategoryUpdateLoading}>
                              {packageCategoryUpdateLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {packageCategoryId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(singlePackageCategory);
                                clearErrors();
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              packageCategoryId
                                ? navigate('/package-category-list')
                                : reset();
                            }}
                            className="btn btn-danger">
                            {packageCategoryId ? 'Cancel' : 'Reset'}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Category Icon
                          <span className="text-danger">&nbsp;*</span>
                        </label>

                        <div className="col-lg-8">
                          <PackageImageDropZone
                            control={control}
                            lenghtInfo={`(Width: 250px X Height: 250px)`}
                            aspectRatioInfo={'100/100'}
                            // widthInfo={"350px"}
                            registerName={'image'}
                            registerpath={(v) =>
                              setValue(`image.path`, v?.path)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        {/* )} */}
      </div>
    </Fragment>
  );
};
