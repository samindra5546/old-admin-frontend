import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { convertToTitleCase } from '../../utilities/helperUtils';
import {
  validateAmount,
  validateNumber
} from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Advertisement = () => {
  const [advertisementId, setAdvertisementId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, rollbackPageByRecords } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const AdvertisementWebImageWidth =
    ImageConfiguration?.AdvertisementWebImageWidth;
  const AdvertisementWebImageHeight =
    ImageConfiguration?.AdvertisementWebImageHeight;
  const AdvertisementMobileImageWidth =
    ImageConfiguration?.AdvertisementMobileImageWidth;
  const AdvertisementMobileImageHeight =
    ImageConfiguration?.AdvertisementMobileImageHeight;

  const { data: { data: locations = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAdvertisementLocation'
  ]);

  const {
    isLoading: allAdvertisementLoading,
    refetch,
    data: { data: allAdvertisement = {} } = {}
  } = useQuery(
    [`/api/Advertisement/GetAll?PageSize=${size}&PageNumber=${page}`],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const advertisement_base_schema = yup.object({
    name: yup
      .string()
      .trim()
      .required('Advertisement name is required')
      .max(200, 'Advertisement name should be less than 200 characters'),

    advertisementLocation: validateAmount().required('Position is required'),
    displayOrder: yup.string().notRequired(),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    priority: validateNumber().required('Priority is required'),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired()
  });

  //advertisement create schema
  const advertisement_create_schema = advertisement_base_schema
    .shape({
      webImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Web image is required');
        } else {
          return yup.string().required('Web image is required');
        }
      }),
      mobileImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile image is required');
        } else {
          return yup.string().required('Mobile image is required');
        }
      })
    })
    .required();

  const advertisement_update_schema = advertisement_base_schema
    .shape({
      webImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Web Image is required');
        } else {
          return yup.string().notRequired();
        }
      }),
      mobileImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  //getting Single Data
  const { refetch: advertisementRefetch } = useQuery(
    [`/api/Advertisement/Get/${advertisementId}`],

    {
      enabled: !!advertisementId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setAdvertisementId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // advertisement create mutation
  const { mutate: advertisementAddMutate, isLoading: advertisementLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Advertisement/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // advertisement update mutation
  const {
    mutate: advertisementUpdateMutate,
    isLoading: advertisementUpdateLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/Advertisement/Update',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setAdvertisementId('');
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/Advertisement/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        setAdvertisementId('');
      }
    });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  // advertisement submit form
  const { handleSubmit, setValue, reset, setFocus, clearErrors, control } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(
        advertisementId
          ? advertisement_update_schema
          : advertisement_create_schema
      ),
      defaultValues: {}
    });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };

    if (advertisementId) {
      payload.id = advertisementId;
      advertisementUpdateMutate(payload);
    } else {
      advertisementAddMutate(payload);
    }
  };
  // advertisement update handler
  const setFormValue = (data) => {
    setAdvertisementId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('priority', data.priority);
    setValue('advertisementLocation', data.advertisementLocation);
    setValue('externalLink', data.externalLink);
    setValue('webImage', data?.webImageURL);
    setValue('mobileImage', data?.mobileImageURL);
    setValue('isActive', data.isActive);

    setFocus('name');
  };
  const formInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'advertisementLocation',
      required: true,
      label: 'Position',
      controller: ReactSelectInputController,
      inputProps: {
        options: locations
      }
    },
    {
      name: 'externalLink'
    },
    {
      name: 'priority',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'webImage',
      label: 'Web Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${AdvertisementWebImageWidth}px X Height: ${AdvertisementWebImageHeight}px)`,
        aspectRatio: AdvertisementWebImageWidth / AdvertisementWebImageHeight
      }
    },
    {
      name: 'mobileImage',
      label: 'Mobile Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${AdvertisementMobileImageWidth}px X Height: ${AdvertisementMobileImageHeight}px)`,
        aspectRatio:
          AdvertisementMobileImageWidth / AdvertisementMobileImageHeight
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

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name'
    },
    {
      field: 'advertisementLocationName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'externalLink',
      renderCell: ({ value }) =>
        value && (
          <Link to={value} target="_blank">
            Go to link{' '}
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </Link>
        )
    },
    {
      field: 'priority'
    },
    {
      field: 'webImageURL',
      headerName: 'Web Image',
      renderCell: ({ row }) => (
        <img
          src={row?.webImageURL}
          alt=""
          className="rounded d-block table-image-view"
          width={'100px'}
          height={'40px'}
        />
      )
    },
    {
      field: 'mobileImageURL',
      headerName: 'Mobile Image',
      renderCell: ({ row }) => (
        <img
          src={row?.mobileImageURL}
          alt=""
          className="rounded d-block table-image-view"
          width={'100px'}
          height={'40px'}
        />
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setAdvertisementId(row?.id)}
              disabled={advertisementId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && advertisementId === row?.id ? (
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

  const filteredFormInputs = formInputs.filter((input) => !input.hidden);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Advertisement"
        motherMenu="Features"
        pageContent="Advertisement"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {advertisementId ? 'Update' : 'Create'} Advertisement
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={filteredFormInputs}
                    />

                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setAdvertisementId('');
                      }}
                      onUpdateReset={() => advertisementRefetch()}
                      isUpdating={advertisementId}
                      isLoading={
                        advertisementLoading || advertisementUpdateLoading
                      }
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
                <h4 className="card-title">Advertisement List</h4>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allAdvertisement?.data}
                  columns={columns}
                  isLoading={allAdvertisementLoading}
                />
                <TablePagination
                  totalPages={allAdvertisement?.totalPages}
                  totalRecords={allAdvertisement?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Advertisement;
