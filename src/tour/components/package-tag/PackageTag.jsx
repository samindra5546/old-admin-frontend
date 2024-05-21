import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { useWatch } from 'react-hook-form';

export const PackageTag = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [packageTagId, setPackageTagId] = useState('');
  const [showTagList, setShowTagList] = useState(true);
  const [singlePackageTag, setSinglePackageTag] = useState({});
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all package tag data
  const {
    isLoading: allPackageTagLoading,
    data: allPackageTag,
    refetch
  } = useGetQuery(['packageTags', page, size], `/packageTags`, {
    onSuccess: (data) => {
      rollbackPageByRecords(data?.totalElements);
    }
  });

  // package tag create mutation
  const { mutate: packageTagCreateMutate, isLoading: packageTagCreateLoading } =
    usePostMutation('/packageTags', {
      onSuccess: (response) => {
        refetch();
        setPackageTagId(response?.data?.data?.id);
        setSinglePackageTag(response?.data?.data);
        setFormValues(response?.data?.data);
      }
    });

  // package tag update mutation
  const { mutate: packageTagUpdateMutate, isLoading: packageTagUpdateLoading } =
    usePutMutation('/packageTags', {
      onSuccess: (response) => {
        refetch();
        setPackageTagId(response?.data?.data?.id);
        setSinglePackageTag(response?.data?.data);
        setFormValues(response?.data?.data);
      }
    });

  const { data: tagIdentifierList } = useGetQuery(
    ['tag_identifier'],
    `/tagIdentifiers/forPackage`
  );

  const packageTagSchema = yup
    .object({
      tagName: yup
        .string()
        .trim()
        .required('Package tag name is required')
        .max(20, "Tag name shouldn't be larger than 20 characters"),
      tagDescription: yup
        .string()
        .trim()
        .nullable()
        .max(255, 'Description should be less than 255 characters'),
      colorCode: yup
        .string()
        .trim()
        .test(
          'equal-to-text-color-code',
          'Color code and text color code cannot be same',
          (value, scheme) => {
            const textColorCode = scheme.parent.textColorCode;
            if (value === textColorCode) {
              return scheme.createError({
                message: 'Color code and text color code cannot be same'
              });
            } else {
              clearErrors('textColorCode');
              return value;
            }
          }
        )
        .required('Color code is required'),
      textColorCode: yup
        .string()
        .trim()
        .test(
          'equal-to-text-color-code',
          'Color code and text color code cannot be same',
          (value, scheme) => {
            const colorCode = scheme.parent.colorCode;
            if (value === colorCode) {
              return scheme.createError({
                message: 'Color code and text color code cannot be same'
              });
            } else {
              clearErrors('colorCode');
              return value;
            }
          }
        )
        .required('Text color code is required'),
      tagIdentifierId: yup.mixed().nullable()
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    watch,
    control,
    formState: { errors }
  } = useHookForm({
    schema: packageTagSchema,
    defaultValues: {
      isActive: true,
      isApplicableForHajjUmrah: false,
      colorCode: '#000000',
      textColorCode: '#dddddd'
    }
  });

  const activeStatus = watch('isActive');
  const hajjUmrahStatus = watch('isApplicableForHajjUmrah');

  const onSubmit = (data) => {
    if (packageTagId) {
      packageTagUpdateMutate({
        id: packageTagId,
        ...data
      });
    } else {
      packageTagCreateMutate(data);
    }
  };

  // package tag update handler
  const packageTagUpdateHandler = (data) => {
    setShowTagList(false);
    clearErrors();
    setPackageTagId(data?.id);
    setSinglePackageTag(data);
    setFormValues(data);
  };

  const setFormValues = (data) => {
    setValue('tagName', data?.tagName);
    setValue('tagDescription', data?.tagDescription);
    setValue('tagIdentifierId', data?.tagIdentifierId);
    setValue('colorCode', data?.colorCode);
    setValue('textColorCode', data?.textColorCode);
    setValue('isNextTripTag', data?.isNextTripTag);
    setValue('isApplicableForHajjUmrah', data?.isApplicableForHajjUmrah);
    setValue('isActive', data?.isActive);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const [tagName, colorcode, textColorCode] = useWatch({
    control,
    name: ['tagName', 'colorCode', 'textColorCode']
  });

  useEffect(() => {
    if (state) {
      packageTagUpdateHandler(state);
    }
  }, [state, tagIdentifierList]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu={
          showTagList
            ? `Package Tag List`
            : `Package Tag List / Package Tag Setup`
        }
        motherMenu="Policy"
        pageContent={
          showTagList
            ? `Package Tag List`
            : `Package Tag List / Package Tag Setup`
        }
      />

      <div className="d-flex justify-content-end align-items-center p-1">
        <CreateOrBackToList path={'/package-tag-list'} type={'list'} />
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <AppCardHeader
              title={`${packageTagId ? 'Update' : 'Create'} Package Tag`}
            />

            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-12">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-tagName">
                          Tag Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-tagName"
                            placeholder="Enter Tag Name"
                            {...register('tagName')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.tagName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-tagDescription">
                          Description
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control"
                            id="val-tagDescription"
                            rows="4"
                            placeholder="Message"
                            {...register('tagDescription')}></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.tagDescription?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="tagIdentifierId">
                          Tag Identifier
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            defaultValue=""
                            {...register('tagIdentifierId')}>
                            <option value="">--Select--</option>
                            {tagIdentifierList?.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.tagIdentifierId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-lg-6">
                      <div className=" form-group mb-3 row">
                        <label
                          className="col-lg-8 col-form-label"
                          htmlFor="val-colorCode">
                          Color Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-4">
                          <input
                            type="color"
                            className="form-control"
                            style={{
                              width: 'unset',
                              minWidth: '120px'
                            }}
                            id="val-colorCode"
                            {...register('colorCode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.colorCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-8 col-form-label"
                          htmlFor="val-textColorCode">
                          Text Color Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-4">
                          <input
                            type="color"
                            defaultValue={'#fff'}
                            className="form-control"
                            style={{
                              width: 'unset',
                              minWidth: '120px'
                            }}
                            id="val-textColorCode"
                            {...register('textColorCode')}
                          />
                          {errors && (
                            <p
                              className="text-danger m-0"
                              style={{ display: 'inline' }}>
                              {errors.textColorCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-3 offset-1 d-flex flex-column justify-content-center">
                      <div
                        style={{ border: '1px solid #9568FF' }}
                        className=" px-2 card m-0 d-flex align-items-center justify-content-center">
                        <button
                          type="button"
                          style={{
                            background: colorcode,
                            color: textColorCode,
                            padding: '0.6rem 1.5rem',
                            borderRadius: '20px'
                          }}>
                          {tagName || 'Preview'}
                        </button>
                      </div>
                      <span className="m-auto">Preview Tag</span>
                    </div>
                    <div className="row">
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-hajjUmrah">
                          Is Hajj/Umrah
                        </label>
                        <div className="col-lg-6 mx-lg-3">
                          <div className="form-check form-switch">
                            <input
                              id="val-hajjUmrah"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('isApplicableForHajjUmrah')}
                              disabled={!!packageTagId}
                            />
                            <label
                              htmlFor="val-hajjUmrah"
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
                        <div className="col-lg-6 mx-lg-3">
                          <div className="form-check form-switch">
                            <input
                              id="val-isActive"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('isActive')}
                            />
                            <label
                              htmlFor="val-isActive"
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
                    </div>
                  </div>
                  <div className="row">
                    <div className="form-group mb-3 row gap-4 mt-2">
                      <div className="col-lg-8 ms-auto d-flex gap-2">
                        {!packageTagId ? (
                          <button
                            type="submit"
                            className="btn btn-secondary"
                            disabled={packageTagCreateLoading}>
                            {packageTagCreateLoading ? `Saving...` : 'Save'}
                          </button>
                        ) : (
                          <button
                            type="submit"
                            className="btn btn-secondary"
                            disabled={packageTagUpdateLoading}>
                            {packageTagUpdateLoading ? 'Updating...' : 'Update'}
                          </button>
                        )}
                        {packageTagId && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormValues(singlePackageTag);
                              clearErrors();
                            }}
                            className="btn btn-info">
                            Reset
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            packageTagId
                              ? navigate('/package-tag-list')
                              : reset();
                          }}
                          className="btn btn-danger">
                          {packageTagId ? 'Cancel' : 'Reset'}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};
