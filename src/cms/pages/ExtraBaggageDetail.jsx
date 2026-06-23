import { closestCenter, DndContext } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import Swal from 'sweetalert2';
import * as yup from 'yup';

import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import CheckBoxInputController from '../../common/components/FormComponents/CheckBoxInputController';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import {
  validateEditor,
  validateNumber
} from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const truncateText = (value = '', length = 40) =>
  value?.length > length ? `${value.slice(0, length)}...` : value || 'N/A';

const formatWeight = (value) =>
  value === null || value === undefined || value === ''
    ? 'N/A'
    : `${Number(value).toFixed(2)}kg`;

const normalizeNumber = (value) =>
  value === '' || value === null || value === undefined ? null : Number(value);

const defaultValues = {
  isNoteComponent: false,
  noteSegment1: '',
  fromAirportSegment1: '',
  toAirportSegment1: '',
  weightBusinessClassSegment1: '',
  weightEconomyClassSegment1: '',
  chargeSegment1: '',
  fromAirportSegment2: '',
  toAirportSegment2: '',
  weightBusinessClassSegment2: '',
  weightEconomyClassSegment2: '',
  chargeSegment2: '',
  isActive: true
};

const buildExtraBaggageDetailPayload = (data = {}) => ({
  isNoteComponent: !!data?.isNoteComponent,
  isActive: !!data?.isActive,
  noteSegment1: data?.isNoteComponent ? data?.noteSegment1 || '' : '',
  fromAirportSegment1: data?.isNoteComponent
    ? ''
    : data?.fromAirportSegment1?.trim?.() || '',
  toAirportSegment1: data?.isNoteComponent
    ? ''
    : data?.toAirportSegment1?.trim?.() || '',
  weightBusinessClassSegment1: data?.isNoteComponent
    ? null
    : normalizeNumber(data?.weightBusinessClassSegment1),
  weightEconomyClassSegment1: data?.isNoteComponent
    ? null
    : normalizeNumber(data?.weightEconomyClassSegment1),
  chargeSegment1: data?.isNoteComponent
    ? ''
    : data?.chargeSegment1?.trim?.() || '',
  fromAirportSegment2: data?.isNoteComponent
    ? ''
    : data?.fromAirportSegment2?.trim?.() || '',
  toAirportSegment2: data?.isNoteComponent
    ? ''
    : data?.toAirportSegment2?.trim?.() || '',
  weightBusinessClassSegment2: data?.isNoteComponent
    ? null
    : normalizeNumber(data?.weightBusinessClassSegment2),
  weightEconomyClassSegment2: data?.isNoteComponent
    ? null
    : normalizeNumber(data?.weightEconomyClassSegment2),
  chargeSegment2: data?.isNoteComponent
    ? ''
    : data?.chargeSegment2?.trim?.() || ''
});

const reorderFilteredItems = (
  allItems = [],
  filteredItems = [],
  activeId,
  overId
) => {
  const activeIndex = filteredItems.findIndex((item) => item?.id === activeId);
  const overIndex = filteredItems.findIndex((item) => item?.id === overId);

  if (activeIndex < 0 || overIndex < 0) return allItems;

  const reorderedFilteredItems = arrayMove(
    filteredItems,
    activeIndex,
    overIndex
  );
  const filteredIds = new Set(filteredItems.map((item) => item?.id));
  let reorderedIndex = 0;

  return allItems.map((item) =>
    filteredIds.has(item?.id) ? reorderedFilteredItems[reorderedIndex++] : item
  );
};

const ExtraBaggageDetail = () => {
  const [extraBaggageDetailId, setExtraBaggageDetailId] = useState(null);
  const [deletingExtraBaggageDetailId, setDeletingExtraBaggageDetailId] =
    useState(null);
  const [orderedRules, setOrderedRules] = useState([]);

  const {
    isLoading: allExtraBaggageDetailLoading,
    refetch,
    data: { data: allExtraBaggageDetail = {} } = {}
  } = useQuery(['/api/ExtraBaggageDetail/GetAll'], {
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const allExtraBaggageDetailList = allExtraBaggageDetail;

  useEffect(() => {
    if (!Array.isArray(allExtraBaggageDetailList)) return;

    const fetchedRules = [...allExtraBaggageDetailList].sort(
      (a, b) => (a?.priority ?? 0) - (b?.priority ?? 0)
    );
    setOrderedRules(fetchedRules);
  }, [allExtraBaggageDetailList]);

  const extraBaggageDetailSchema = useMemo(
    () =>
      yup.object().shape({
        isNoteComponent: yup.boolean().notRequired(),
        noteSegment1: yup.lazy((_, context) =>
          context?.parent?.isNoteComponent
            ? validateEditor('Note 1')
            : yup.string().nullable().notRequired()
        ),
        fromAirportSegment1: yup.string().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .trim()
              .required('Airport From Name (Segment-1) is required')
              .test(
                'different-route-segment-1-from',
                'From and To airports must be different for Segment-1',
                function (value) {
                  return (
                    value?.trim()?.toLowerCase() !==
                    this.parent?.toAirportSegment1?.trim()?.toLowerCase()
                  );
                }
              ),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        toAirportSegment1: yup.string().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .trim()
              .required('Airport To Name (Segment-1) is required')
              .test(
                'different-route-segment-1-to',
                'From and To airports must be different for Segment-1',
                function (value) {
                  return (
                    value?.trim()?.toLowerCase() !==
                    this.parent?.fromAirportSegment1?.trim()?.toLowerCase()
                  );
                }
              ),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        weightBusinessClassSegment1: validateNumber().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .required('Weight Business Class (Segment-1) is required')
              .min(0, 'Weight Business Class (Segment-1) cannot be negative'),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        weightEconomyClassSegment1: validateNumber().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .required('Weight Economy Class (Segment-1) is required')
              .min(0, 'Weight Economy Class (Segment-1) cannot be negative'),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        chargeSegment1: yup.string().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .trim()
              .required('Charge (Segment-1) is required')
              .max(
                500,
                'Charge (Segment-1) should be less than 500 characters'
              ),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        fromAirportSegment2: yup.string().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .trim()
              .required('Airport From Name (Segment-2) is required')
              .test(
                'different-route-segment-2-from',
                'From and To airports must be different for Segment-2',
                function (value) {
                  return (
                    value?.trim()?.toLowerCase() !==
                    this.parent?.toAirportSegment2?.trim()?.toLowerCase()
                  );
                }
              ),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        toAirportSegment2: yup.string().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .trim()
              .required('Airport To Name (Segment-2) is required')
              .test(
                'different-route-segment-2-to',
                'From and To airports must be different for Segment-2',
                function (value) {
                  return (
                    value?.trim()?.toLowerCase() !==
                    this.parent?.fromAirportSegment2?.trim()?.toLowerCase()
                  );
                }
              ),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        weightBusinessClassSegment2: validateNumber().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .required('Weight Business Class (Segment-2) is required')
              .min(0, 'Weight Business Class (Segment-2) cannot be negative'),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        weightEconomyClassSegment2: validateNumber().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .required('Weight Economy Class (Segment-2) is required')
              .min(0, 'Weight Economy Class (Segment-2) cannot be negative'),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        chargeSegment2: yup.string().when('isNoteComponent', {
          is: false,
          then: (schema) =>
            schema
              .trim()
              .required('Charge (Segment-2) is required')
              .max(
                500,
                'Charge (Segment-2) should be less than 500 characters'
              ),
          otherwise: (schema) => schema.nullable().notRequired()
        }),
        isActive: yup.boolean().notRequired()
      }),
    []
  );

  const { refetch: extraBaggageDetailRefetch } = useQuery(
    [`/api/ExtraBaggageDetail/Get/${extraBaggageDetailId}`],
    {
      enabled: !!extraBaggageDetailId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setExtraBaggageDetailId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const {
    mutate: extraBaggageDetailAddMutate,
    isLoading: extraBaggageDetailLoading
  } = useCmsCreate({
    endpoint: '/api/ExtraBaggageDetail/Add',
    onSuccess: () => {
      reset(defaultValues);
      refetch();
    }
  });

  const {
    mutate: extraBaggageDetailUpdateMutate,
    isLoading: extraBaggageDetailUpdateLoading
  } = useCmsUpdate({
    endpoint: '/api/ExtraBaggageDetail/Update',
    onSuccess: () => {
      refetch();
      reset(defaultValues);
      setExtraBaggageDetailId(null);
    }
  });

  const { mutate: updatePriorityMutate, isLoading: updatePriorityLoading } =
    useCmsUpdate({
      endpoint: '/api/ExtraBaggageDetail/UpdatePriority',
      onSuccess: () => {
        refetch();
      }
    });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/ExtraBaggageDetail/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();

      if (extraBaggageDetailId === deletingExtraBaggageDetailId) {
        reset(defaultValues);
        setExtraBaggageDetailId(null);
      }
    },
    onSettled: () => {
      setDeletingExtraBaggageDetailId(null);
    }
  });

  const { handleSubmit, reset, setFocus, clearErrors, control, watch } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(extraBaggageDetailSchema),
      defaultValues
    });

  const isNoteComponent = watch('isNoteComponent');
  const isUpdating = !!extraBaggageDetailId;

  const onSubmit = (data) => {
    const payload = buildExtraBaggageDetailPayload(data);

    if (extraBaggageDetailId) {
      payload.id = extraBaggageDetailId;
      extraBaggageDetailUpdateMutate(payload);
    } else {
      extraBaggageDetailAddMutate(payload);
    }
  };

  const setFormValue = (data) => {
    setExtraBaggageDetailId(data?.id);
    clearErrors();
    reset({
      ...defaultValues,
      ...data
    });

    setFocus(data?.isNoteComponent ? 'noteSegment1' : 'fromAirportSegment1');
    scrollToForm();
  };

  const handleFormReset = () => {
    reset(defaultValues);
    setExtraBaggageDetailId(null);
  };

  const deleteHandler = async (id) => {
    if (!id) return;

    const result = await deleteConfirmation();

    if (result.isConfirmed) {
      setDeletingExtraBaggageDetailId(id);
      deleteMutate(id);
    }
  };

  const handleDragEnd = ({ active, over }) => {
    if (!over || active?.id === over?.id) return;

    const updatedRules = reorderFilteredItems(
      orderedRules,
      orderedRules,
      active?.id,
      over?.id
    );

    setOrderedRules(updatedRules);

    updatePriorityMutate({
      items: updatedRules.map((item, index) => ({
        id: item?.id,
        priority: index + 1
      }))
    });
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Extra Baggage Details"
        motherMenu="CMS"
        pageContent="Extra Baggage Details"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {isUpdating ? 'Update' : 'Create'} Extra Baggage Details
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    {!isNoteComponent ? (
                      <div className="row">
                        <div className="col-xl-6">
                          <RouteSegmentSection
                            title="Segment -1"
                            segmentNumber={1}
                            control={control}
                          />
                        </div>
                        <div className="col-xl-6">
                          <RouteSegmentSection
                            title="Segment -2"
                            segmentNumber={2}
                            control={control}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="row">
                        <div className="col-xl-12 mb-3">
                          <FormInputLabel
                            label="Note 1"
                            inputName="noteSegment1"
                          />
                          <RichTextEditorController
                            control={control}
                            name="noteSegment1"
                            minHeight={280}
                            showCustomButtons
                          />
                        </div>
                      </div>
                    )}

                    <div className="mb-3 mt-2">
                      <div className="border rounded px-3 py-2 d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <CheckBoxInputController
                          control={control}
                          name="isNoteComponent"
                          defaultValue={false}
                          activeText="Is Note Component"
                          className="mb-0"
                        />

                        <div className="d-flex align-items-center gap-3">
                          <span className="fw-medium text-dark mb-0">
                            Status
                          </span>
                          <div className="">
                            <SwitchInputController
                              control={control}
                              name="isActive"
                              activeText="Active"
                              inactiveText="Inactive"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => extraBaggageDetailRefetch()}
                      isUpdating={isUpdating}
                      isNoColumn
                      isLoading={
                        extraBaggageDetailLoading ||
                        extraBaggageDetailUpdateLoading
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
              <div className="card-header d-flex justify-content-between flex-wrap gap-3 align-items-center">
                <h4 className="card-title">Extra Baggage Details List</h4>

                <div className="d-flex gap-2 flex-wrap align-items-center justify-content-end">
                  {updatePriorityLoading && (
                    <span className="text-primary fw-semibold">
                      Saving order...
                    </span>
                  )}
                </div>
              </div>
              <div className="card-body">
                <Table
                  responsive
                  className="primary-table-bordered table-bordered table-container">
                  <thead className="thead-primary">
                    <tr>
                      <th
                        scope="col"
                        className="text-center"
                        style={{ width: '4%' }}>
                        Move
                      </th>
                      <th
                        scope="col"
                        className="text-center"
                        style={{ width: '4%' }}>
                        SL
                      </th>
                      <th scope="col">Pair-1 Route</th>
                      <th scope="col">Pair-1 Weights</th>
                      <th scope="col">Pair-1 Charge</th>
                      <th scope="col">Pair-2 Route</th>
                      <th scope="col">Pair-2 Weights</th>
                      <th scope="col">Pair-2 Charge</th>
                      <th scope="col">Priority</th>
                      <th scope="col">Status</th>
                      <th
                        scope="col"
                        className="text-center sticky-col-right"
                        style={{ width: '6%' }}>
                        Actions
                      </th>
                    </tr>
                  </thead>

                  {allExtraBaggageDetailLoading || updatePriorityLoading ? (
                    <TableLoaderSkeleton rowCount={10} />
                  ) : !orderedRules?.length ? (
                    <TableEmptyMessage />
                  ) : (
                    <tbody>
                      <DndContext
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}>
                        <SortableContext
                          items={orderedRules.map((rule) => rule?.id)}
                          strategy={verticalListSortingStrategy}>
                          {orderedRules.map((rule, index) => (
                            <ExtraBaggageDetailDraggableRow
                              key={rule?.id}
                              rule={rule}
                              index={index}
                              currentEditingId={extraBaggageDetailId}
                              deleteLoading={deleteLoading}
                              deletingId={deletingExtraBaggageDetailId}
                              onEdit={setExtraBaggageDetailId}
                              onDelete={deleteHandler}
                            />
                          ))}
                        </SortableContext>
                      </DndContext>
                    </tbody>
                  )}
                </Table>
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

const RouteSegmentSection = ({
  title = '',
  segmentNumber = 1,
  control = {}
}) => {
  const fromFieldName = `fromAirportSegment${segmentNumber}`;
  const toFieldName = `toAirportSegment${segmentNumber}`;
  const weightBusinessFieldName = `weightBusinessClassSegment${segmentNumber}`;
  const weightEconomyFieldName = `weightEconomyClassSegment${segmentNumber}`;
  const chargeFieldName = `chargeSegment${segmentNumber}`;

  return (
    <div className="mb-4 border rounded p-3 h-100">
      <h5 className="mb-3">{title}</h5>

      <div className="mb-3">
        <FormInputLabel
          label={`Airport From Name (Segment-${segmentNumber})`}
          inputName={fromFieldName}
          required
        />
        <TextInputController
          control={control}
          name={fromFieldName}
          placeholder="Enter airport name"
        />
      </div>

      <div className="mb-3">
        <FormInputLabel
          label={`Airport To Name (Segment-${segmentNumber})`}
          inputName={toFieldName}
          required
        />
        <TextInputController
          control={control}
          name={toFieldName}
          placeholder="Enter destination airport"
        />
      </div>

      <div className="mb-3">
        <FormInputLabel
          label={`Weight Business Class (Segment-${segmentNumber})`}
          inputName={weightBusinessFieldName}
          required
        />
        <TextInputController
          control={control}
          name={weightBusinessFieldName}
          type="number"
          min={0}
          placeholder="Enter weight in kg"
        />
      </div>

      <div className="mb-3">
        <FormInputLabel
          label={`Weight Economy Class (Segment-${segmentNumber})`}
          inputName={weightEconomyFieldName}
          required
        />
        <TextInputController
          control={control}
          name={weightEconomyFieldName}
          type="number"
          min={0}
          placeholder="Enter weight in kg"
        />
      </div>

      <div className="mb-3">
        <FormInputLabel
          label={`Charge (Segment-${segmentNumber})`}
          inputName={chargeFieldName}
          required
        />
        <TextAreaInputController
          control={control}
          name={chargeFieldName}
          rowNumber={8}
          placeholder="Enter charge details"
        />
      </div>
    </div>
  );
};

const ExtraBaggageDetailDraggableRow = ({
  rule = {},
  index = 0,
  currentEditingId = null,
  deleteLoading = false,
  deletingId = null,
  onEdit = () => {},
  onDelete = () => {}
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: rule?.id,
    transition: {
      duration: 150,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    }
  });
  const attributeListeners = { ...attributes, ...listeners };

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    transition,
    color: isOver ? 'blue' : undefined
  };

  return (
    <tr style={style} ref={setNodeRef}>
      <td className="text-center" {...attributeListeners}>
        <RxDragHandleHorizontal className="d-block mx-auto fs-3" />
      </td>
      <td className="text-center sticky-col-left" {...attributeListeners}>
        {index + 1}
      </td>
      <td>
        {`${rule?.fromAirportSegment1 || 'N/A'} -> ${
          rule?.toAirportSegment1 || 'N/A'
        }`}
      </td>
      <td>
        {`Business: ${formatWeight(
          rule?.weightBusinessClassSegment1
        )} | Economy: ${formatWeight(rule?.weightEconomyClassSegment1)}`}
      </td>
      <td title={rule?.chargeSegment1 || 'N/A'}>
        {truncateText(rule?.chargeSegment1)}
      </td>
      <td>
        {`${rule?.fromAirportSegment2 || 'N/A'} -> ${
          rule?.toAirportSegment2 || 'N/A'
        }`}
      </td>
      <td>
        {`Business: ${formatWeight(
          rule?.weightBusinessClassSegment2
        )} | Economy: ${formatWeight(rule?.weightEconomyClassSegment2)}`}
      </td>
      <td title={rule?.chargeSegment2 || 'N/A'}>
        {truncateText(rule?.chargeSegment2)}
      </td>
      <td>{rule?.priority ?? 'N/A'}</td>
      <td>
        <ActiveStatusTableCell isActive={rule?.isActive} />
      </td>
      <td className="text-center sticky-col-right">
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => onEdit(rule?.id)}
              disabled={currentEditingId === rule?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && deletingId === rule?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => onDelete(rule?.id)}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      </td>
    </tr>
  );
};

export default ExtraBaggageDetail;
