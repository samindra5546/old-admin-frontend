import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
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
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { convertToTitleCase, scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const AirlineWiseSeatClass = () => {
  const [seatId, setSeatId] = useState('');
  const { airlinePageId } = useParams();
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const schema = yup
    .object()
    .shape({
      cabinClassId: validateNumber().required('Cabin Class is required'),
      description: yup.string().trim().required('Description required'),
      imagePathName: !seatId
        ? yup
            .mixed()
            .required('Image is required')
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
        : yup.lazy((value) => {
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

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(schema);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const formInputs = [
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: cabinClassesOptions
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
      name: 'imagePathName',
      label: 'Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: 600px X Height: 400px)`
      }
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setValue('description', data?.description);
    setValue('imagePathName', data?.imageUrl);
    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const {
    data: { data: allData = {} } = {},
    isLoading: allDataLoading,
    refetch: allDataRefetch
  } = useQuery(
    [
      `/api/AirlineWiseSeatClass/GetAll?PageNumber=${page}&PageSize=${size}&AirlinePageId=${airlinePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/AirlineWiseSeatClass/Get/${seatId}`],
    {
      enabled: !!seatId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSeatId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'airlineName'
    },
    {
      field: 'cabinClassName',
      headerName: 'Cabin Class',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'imageUrl',
      headerName: 'Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            src={value}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          'N/A'
        )
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => {
        return !value
          ? 'N/A'
          : value?.length > 30
            ? value?.replace(/<[^>]*>|&[\w#]+;/gi, ' ').slice(0, 30) + '...'
            : value;
      }
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={
                AdminComponentCode.AirlineWiseFlightFacilityUpdate
              }>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={seatId === row?.id}
                onClick={() => setSeatId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/AirlineWiseSeatClass/Add',
      isMultiPart: true,
      onSuccess: () => {
        allDataRefetch();
        reset();
      }
    });

  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlineWiseSeatClass/Update',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        setSeatId(null);
        allDataRefetch();
      }
    });

  const handleFormSubmit = (data) => {
    if (detectUnsafeHtml(data.description)) return;

    if (seatId) {
      data['id'] = seatId;
      updateMutation({ ...data, airlinePageId: parseInt(airlinePageId) });
    } else {
      createMutation({ ...data, airlinePageId: parseInt(airlinePageId) });
    }
  };

  const handleFormReset = () => {
    setSeatId(null);
    reset();
  };

  return (
    <div>
      <PageTitle
        activeMenu="Airline Wise Seat Class"
        motherMenu="Airline Wise Page Setup"
        isBack
      />

      <FormPermissionWrapper
        addComponentCode={AdminComponentCode.AirlineWiseFlightFacilityAdd}
        updateComponentCode={AdminComponentCode.AirlineWiseFlightFacilityUpdate}
        isUpdating={!!seatId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {seatId ? 'Update' : 'Create'} Airline Wise Seat Class
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)} id="facility-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <div className="row form-group">
                <div className="col-xl-12">
                  {/* description */}
                  <div className="form-group mb-3 row">
                    <div className="col-xl-2">
                      <FormInputLabel
                        label={'Description'}
                        inputName={'description'}
                        required
                      />
                    </div>
                    <div className="col-xl-9 ps-1">
                      <RichTextEditorController
                        minHeight="400"
                        control={control}
                        name="description"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(singleData)}
                isUpdating={!!seatId}
                isLoading={createLoading || updateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper
        componentCode={AdminComponentCode.AirlineWiseFlightFacilityView}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Airline Wise Seat Class List</h4>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allData?.data}
              tableLoading={allDataLoading}
            />

            <TablePagination
              totalPages={allData?.totalPages}
              totalRecords={allData?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default AirlineWiseSeatClass;
