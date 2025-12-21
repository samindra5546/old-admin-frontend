import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import BlogsTable from '../components/AdminPanel/BlogsTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Blogs = () => {
  const [blogIdForUpdate, setBlogIdForUpdate] = useState('');
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const { ImageConfiguration = {} } = useConfigurationContext();

  const BlogWebBannerWidth = ImageConfiguration?.BlogWebBannerWidth;
  const BlogMobileBannerWidth = ImageConfiguration?.BlogMobileBannerWidth;
  const BlogWebBannerHeight = ImageConfiguration?.BlogWebBannerHeight;
  const BlogMobileBannerHeight = ImageConfiguration?.BlogMobileBannerHeight;

  // getting All data
  const {
    isLoading: blogsLoading,
    refetch,
    data: blogsData = {}
  } = useQuery(
    [
      `/api/BlogPost/GetAll?HeaderName=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/BlogPost/Get/${blogIdForUpdate}`],
    {
      enabled: !!blogIdForUpdate,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormData(data);
      },
      onError: (response) => {
        setBlogIdForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const schema = yup
    .object()
    .shape({
      headerName: yup
        .string()
        .trim()
        .required('Title is required')
        .max(200, 'Title should be less than 200 characters'),
      contentBody: yup.string().test({
        name: 'plainContentCheck',
        message: 'Content body is required',
        test: (value = '') => {
          return !!value?.replace(/<[^>]*>|&[\w#]+;/gi, '')?.length;
        }
      }),
      webBannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Web Banner Image is required field');
        } else {
          return yup.string().required('Web Banner Image is required field');
        }
      }),
      mobileBannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Banner Image is required field');
        } else {
          return yup.string().required('Mobile Banner Image is required field');
        }
      })
    })
    .required();

  // ADD mutation
  const { mutate: blogAddMutate, isLoading: blogAddMutateLoading } =
    useAdminPanelCreate({
      endpoint: '/api/BlogPost/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // PUT mutation
  const { mutate: blogUpdateMutate, isLoading: blogUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/BlogPost/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setBlogIdForUpdate('');
      }
    });

  // submit form
  const { handleSubmit, setValue, setFocus, reset, control } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  // on submit
  const onSubmit = (data) => {
    if (detectUnsafeHtml(data.contentBody)) return;

    const payload = {
      ...data,
      webBannerImage:
        typeof data.webBannerImage === 'object' ? data.webBannerImage : null,
      mobileBannerImage:
        typeof data.mobileBannerImage === 'object'
          ? data.mobileBannerImage
          : null
    };

    if (blogIdForUpdate) {
      payload.id = blogIdForUpdate;
      blogUpdateMutate(payload);
    } else {
      blogAddMutate(payload);
    }
  };

  // update handler
  const setFormData = (data) => {
    reset();

    setBlogIdForUpdate(data?.id);
    setValue('headerName', data.headerName);
    setValue('contentBody', data.contentBody);
    setValue('webBannerImage', data.webBannerPath);
    setValue('mobileBannerImage', data.mobileBannerPath);
    setValue('metaTitle', data?.metaTitle);
    setValue('metaDescription', data?.metaDescription);
    setValue('isActive', data?.isActive);

    scrollToForm();
    setFocus('headerName');
  };

  const formInputs = [
    {
      name: 'webBannerImage',
      label: 'Web Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${BlogWebBannerWidth}px X Height: ${BlogWebBannerHeight}px)`,
        aspectRatio: 6 / 2
      }
    },

    {
      name: 'mobileBannerImage',
      label: 'Mobile Banner Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${BlogMobileBannerWidth}px X Height: ${BlogMobileBannerHeight}px)`,
        aspectRatio: 6 / 2
      }
    },
    {
      name: 'headerName',
      label: 'Blog Title',
      required: true
    },
    { name: 'metaTitle' },
    {
      name: 'metaDescription',
      controller: TextAreaInputController,
      inputProps: { rowNumber: 3 }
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

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Blogs"
        motherMenu="Features"
        pageContent="Features"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}
          isUpdating={!!blogIdForUpdate}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {blogIdForUpdate ? 'Update' : 'Create'} Blog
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
                        {/* contentBody */}
                        <div className="form-group mb-3 row">
                          <div className="col-xl-2">
                            <FormInputLabel
                              label={'Content Body'}
                              inputName={'contentBody'}
                              required
                            />
                          </div>
                          <div className="col-xl-9 ps-1">
                            <RichTextEditorController
                              minHeight="500"
                              control={control}
                              name="contentBody"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setBlogIdForUpdate('');
                      }}
                      onUpdateReset={() => singleDataRefetch()}
                      isUpdating={blogIdForUpdate}
                      isLoading={blogAddMutateLoading || blogUpdateLoading}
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
                <h4 className="card-title">Blog List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <BlogsTable
                  data={blogsData?.data}
                  dataLoading={blogsLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  setId={setBlogIdForUpdate}
                  refetch={refetch}
                  blogId={blogIdForUpdate}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Blogs;
