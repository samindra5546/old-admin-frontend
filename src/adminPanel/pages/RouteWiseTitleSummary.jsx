import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const RouteWiseTitleAndSummary = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [titleSummaryId, setTitleSummaryId] = useState(null);
  const { ImageConfiguration = {} } = useConfigurationContext();
  const { routePageId } = useParams();

  const BannerImageUrlWidth = ImageConfiguration?.BannerImageUrlWidth;
  const BannerImageUrlHeight = ImageConfiguration?.BannerImageUrlHeight;

  //getting all title summary data
  const {
    refetch,
    isLoading: titleSummaryAllDataLoading,
    data: { data: titleSummaryAllData = {} } = {}
  } = useQuery(
    [
      `/api/Basics/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}&SlugId=${routePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  // slug dropdown
  const { data: { data: slugDropdownList = [] } = {} } = useQuery([
    '/api/Slugs/GetDropdownForSlugs'
  ]);

  //getting single title summary data
  const { refetch: singleRefetch } = useQuery(
    [`/api/Basics/Get/${titleSummaryId}`],
    {
      enabled: !!titleSummaryId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setTitleSummaryId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addTitleSummaryMutation, isLoading: addTitleSummaryLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Basics/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const {
    mutate: updateTitleSummaryMutation,
    isLoading: updateTitleSummaryLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/Basics/Update',
    isMultiPart: true,
    onSuccess: () => {
      setTitleSummaryId(null);
      refetch();
      reset();
    }
  });

  // service Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/Basics/Delete',
      onSuccess: () => {
        refetch();
      }
    });

  const deleteHandler = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutate(id);
    reset();
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'slugName'
    },
    {
      field: 'headline',
      renderCell: ({ value }) => (
        <div title={value || ''}>
          {value?.length > 40 ? value?.slice(0, 40) + '...' : value || ''}
        </div>
      )
    },
    {
      field: 'landingDescription',
      renderCell: ({ value }) => (
        <span title={value}>
          {value?.length > 30 ? value?.slice(0, 30) + '...' : value}
        </span>
      )
    },
    {
      field: 'contentDescription',
      renderCell: ({ value }) => (
        <span title={value}>
          {value?.length > 30 ? value?.slice(0, 30) + '...' : value}
        </span>
      )
    },
    {
      field: 'heroImageURL',
      bodyClasses: 'mx-auto text-center',
      renderCell: ({ row }) =>
        row?.heroImageURL ? (
          <img
            src={row?.heroImageURL}
            alt="hero-banner"
            className="rounded table-image-view"
            width={'100px'}
            height={'50px'}
          />
        ) : (
          <span>N/A</span>
        )
    },
    {
      field: 'isActive',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          activeText="Yes"
          inactiveText="No"
          showIcon={false}
          isActive={value}
        />
      )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center sticky-col-right',
      bodyClasses: 'w-10 text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setTitleSummaryId(row?.id)}
              disabled={titleSummaryId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && titleSummaryId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // title summary validation schema
  const baseSchema = {
    slugId: yup
      .number()
      .typeError('Slug is required')
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Slug is Required'),
    headline: yup
      .string()
      .trim()
      .max(100, 'Please keep the headline under 100 characters')
      .required('Headline is required'),

    landingDescription: yup
      .string()
      .required('Landing Description Is Required'),
    contentDescription: yup
      .string()
      .required('Content Description Is Required'),
    isActive: yup.boolean().required('Status is required')
  };

  const titleSummaryAddSchema = yup
    .object()
    .shape({
      ...baseSchema,
      heroImage: yup
        .mixed()
        .required('Hero Image is required')
        .test(
          'fileSize',
          'Hero Image required with Maximum file size 2MB',
          (value) => {
            return value?.size <= 2 * 1024 * 1024;
          }
        )
    })
    .required();

  const titleSummaryUpdateSchema = yup
    .object()
    .shape({
      ...baseSchema,
      heroImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Hero Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      titleSummaryId ? titleSummaryUpdateSchema : titleSummaryAddSchema
    ),
    defaultValues: {
      slugId: null,
      headline: '',
      landingDescription: '',
      contentDescription: '',
      heroImage: null,
      isActive: true
    }
  });

  const onSubmit = (data) => {
    if (detectUnsafeHtml(data.landingDescription)) return;
    if (detectUnsafeHtml(data.contentDescription)) return;

    const playLoad = {
      ...data,
      heroImage: typeof data.heroImage === 'object' ? data.heroImage : null
    };

    if (!titleSummaryId) {
      addTitleSummaryMutation(playLoad);
    } else {
      updateTitleSummaryMutation({
        id: titleSummaryId,
        ...playLoad
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('slugId', data?.slugId);
    setValue('headline', data?.headline);
    setValue('landingDescription', data?.landingDescription);
    setValue('contentDescription', data?.contentDescription);
    setValue('isActive', data?.isActive);
    setValue('heroImage', data?.heroImageURL || null);

    setFocus('slugId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 200
    });
  };

  const inputFields = [
    {
      name: 'slugId',
      label: 'Slug Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: slugDropdownList,
        showLabelForSlug: true
      }
    },
    {
      name: 'headline',
      required: true
    },
    {
      name: 'heroImage',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${BannerImageUrlWidth}px X Height: ${BannerImageUrlHeight}px)`,
        aspectRatio: 6 / 2
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Is Active',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Route Wise Title And Summary"
        motherMenu="Route Wise Page"
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={titleSummaryId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {titleSummaryId ? 'Update' : 'Create'} Route Wise Title And
                  Summary
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  {/* input form section */}
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <div className="row form-group">
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <div className="col-xl-2">
                            <FormInputLabel
                              label="Landing Description"
                              inputName={'landingDescription'}
                              required
                            />
                          </div>
                          <div className="col-xl-9 ps-1">
                            <RichTextEditorController
                              minHeight="200"
                              control={control}
                              name="landingDescription"
                            />
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <div className="col-xl-2">
                            <FormInputLabel
                              label="Content Description"
                              inputName={'contentDescription'}
                              required
                            />
                          </div>
                          <div className="col-xl-9 ps-1">
                            <RichTextEditorController
                              minHeight="200"
                              control={control}
                              name="contentDescription"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={
                        addTitleSummaryLoading || updateTitleSummaryLoading
                      }
                      onFormReset={() => {
                        reset();
                        setTitleSummaryId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!titleSummaryId}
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
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">
                  Route Wise Title And Summary List
                </h4>
                <TableSearchBar placeholderText="Enter Slug Name" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={titleSummaryAllData?.data}
                  tableLoading={titleSummaryAllDataLoading}
                />

                <TablePagination
                  totalPages={titleSummaryAllData?.totalPages}
                  totalRecords={titleSummaryAllData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseTitleAndSummary;
