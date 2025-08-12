import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';

import { useForm, useWatch } from 'react-hook-form';

import * as yup from 'yup';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import { isEmptyObject } from '../../utils/commonFunc';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../utils/formText';
import CommonInputFields from '../common/CommonInputFields';

function CreateOrUpdateFinancialReportCaption({
  title,
  refetch,
  editItem,
  closeBtn,
  reportTypeData
}) {
  const isEdit = !isEmptyObject(editItem);
  const [selectedParentId, setSelectedParentId] = useState(0);

  const initialValues = {
    code: '',
    caption: '',
    isActive: true,
    level: '',
    order: '',
    reportType: '',
    parentId: '',
    textAlignment: 'left',
    backgroundColor: '#ffffff',
    clickSequence: '',
    isBold: false
  };

  const {
    handleSubmit,
    reset,
    setValue,
    control,
    setError,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        reportType: yup.string().trim().required('Report Type is required'),
        code: yup.string().required('Code is required'),
        caption: yup.string().required('Caption is required'),
        level: yup.string().required('Level is required'),
        order: yup.string().required('Order is required'),
        clickSequence: yup.string().required('Sequence is required')
      })
    ),
    defaultValues: initialValues,
    values: !isEdit
      ? initialValues
      : {
          code: editItem?.code || '',
          caption: editItem?.caption || '',
          level: editItem?.level || '',
          parentId: editItem?.parentId || '',
          order: editItem?.order || '',
          reportType: editItem?.reportTypeId || '',
          isActive: editItem?.isActive || '',
          textAlignment: editItem?.textAlignment || '',
          backgroundColor: editItem?.backgroundColor || '',
          clickSequence: editItem?.clickSequence || '',
          isBold: editItem?.isBold || '',
          id: editItem?.id
        }
  });

  const [level, reportType] =
    useWatch({ control, name: ['level', 'reportType'] })?.map((item) =>
      Number(item)
    ) || [];

  const onChangeCustom = (event) => {
    const level = Number(event?.target?.value || '');
    const editLevelValue = Number(editItem?.level);

    if (isEdit) {
      if (level === editLevelValue) {
        setValue('parentId', editItem?.parentId);
        setValue('level', editItem?.level);
      } else {
        setValue('parentId', '', { shouldDirty: true });
      }
    } else {
      setValue('level', level, { shouldDirty: true });
    }
  };

  //get initial data
  const { data: InitialData } = useGET(
    API?.GetInitialDataByParentId,
    {
      parentId: parseInt(selectedParentId)
    },
    parseInt(selectedParentId) > 0
  );

  const getSelectedValue = (obj) => {
    if (isEmptyObject(obj)) return;
    setValue('parentId', obj?.id, { shouldDirty: true });
    setSelectedParentId(obj?.id);
  };

  useEffect(() => {
    const { code, level, order, sequence } = InitialData?.data || {};
    if (InitialData?.data) {
      setValue('code', code);
      setValue('level', level);
      setValue('order', order);
      setValue('clickSequence', sequence);
    }
  }, [InitialData?.data]);

  const getSelectedValueForReportType = (obj) => {
    if (isEdit) {
      if (obj?.id !== editItem?.reportTypeId) {
        setValue('parentId', '', { shouldDirty: true });
      } else {
        setValue('parentId', editItem?.parentId, { shouldDirty: true });
      }
    }

    if (isEmptyObject(obj)) return;
    setValue('reportType', obj?.id, { shouldDirty: true });
  };

  // Get Valid Caption Parent
  const captionParent = API.frc_dropdown_for_captions__api;
  const { data: parentData } = useGET(
    captionParent,
    {
      // level,
      reportType: editItem?.id > 0 ? editItem?.reportTypeId : reportType
    },
    // !!(level > 1) && !!reportType
    !!(editItem?.id > 0 && editItem?.reportTypeId > 0) || reportType > 0
  );

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    const prevReportType = reportType;
    reset({ ...initialValues, reportType: prevReportType });
    setSelectedParentId(0);
    refetch();
    // closeBtn();
  };

  //Add caption
  const AddCaption = API.create_financial_report_caption__api;
  const { mutate, isLoading: createIsLoading } = usePost(AddCaption, onSuccess);

  //update caption
  const UpdateCaption = API.update_financial_report_caption__api;
  const { mutate: CFS_Update, isLoading: updateIsLoading } = usePut(
    UpdateCaption,
    onSuccess
  );

  const onSubmit = (data) => {
    if (Number(level) > 1 && !Number(data?.parentId)) {
      setError('parentId', {
        type: 'manual',
        message: 'Parent is required'
      });
      return;
    }

    const formData = {
      id: data?.id,
      caption: data?.caption,
      code: data?.code,
      level: Number(data?.level),
      parentId: Number(data?.parentId),
      order: Number(data?.order),
      reportType: Number(data?.reportType),
      isActive: Boolean(data?.isActive),
      textAlignment: data?.textAlignment,
      backgroundColor: data?.backgroundColor,
      clickSequence: data?.clickSequence,
      isBold: Boolean(data?.isBold)
    };

    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(formData);
    } else {
      CFS_Update(formData);
    }
  };

  const handleFormReset = () => {
    reset();
    setSelectedParentId(0);
  };

  // form texts
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;
  const hasReportType = editItem?.reportTypeId > 0 || reportType > 0;
  const hasParentId = editItem?.parentId > 0 || selectedParentId > 0;

  const fields = [
    {
      label: 'Report Type',
      name: 'reportType',
      type: 'searchableDropdown',
      placeholder: 'Select one',
      isRequired: true,
      labelKey: 'name',
      valueKey: 'id',
      options: reportTypeData || [],
      onChangeHandler: getSelectedValueForReportType,
      disabled: false
    },
    {
      label: 'Parent',
      name: 'parentId',
      type: 'searchableDropdown',
      placeholder: 'Select one',
      isRequired: false,
      labelKey: 'name',
      valueKey: 'id',
      options: parentData?.data ?? [],
      onChangeHandler: getSelectedValue,
      disabled: !hasReportType
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code',
      isRequired: true,
      disabled: !hasParentId
    },
    {
      label: 'Caption',
      name: 'caption',
      type: 'text',
      placeholder: 'Enter Caption',
      isRequired: true,
      disabled: !hasParentId
    },
    {
      label: 'Level',
      name: 'level',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true,
      onChangeCustom: onChangeCustom,
      disabled: !hasParentId
    },
    {
      label: 'Order',
      name: 'order',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true,
      disabled: !hasParentId
    },
    {
      label: 'Sequence',
      name: 'clickSequence',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true,
      disabled: !hasParentId
    },
    {
      label: 'Text Alignment',
      name: 'textAlignment',
      type: 'searchableDropdown',
      placeholder: 'Select one',
      isRequired: false,
      labelKey: 'name',
      valueKey: 'id',
      options: [
        { name: 'Left', id: 'left' },
        { name: 'Center', id: 'center' },
        { name: 'Right', id: 'right' }
      ],
      disabled: !hasParentId
    },
    {
      label: 'Background Color',
      name: 'backgroundColor',
      type: 'color',
      placeholder: 'Enter Code',
      isRequired: false,
      disabled: !hasParentId
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Status',
      type: 'status',
      isRequired: false,
      disabled: !hasParentId
    },
    {
      label: 'Bold',
      text: 'Yes',
      name: 'isBold',
      type: 'checkbox',
      isRequired: false,
      disabled: !hasParentId
    }
  ];

  return (
    <div className="card-body">
      <div className="form-validation px-5 pt-3">
        <form
          className="form-validate"
          action="#"
          method="post"
          onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {fields?.length > 0 &&
              fields.map((field, index) => (
                <div className="col-6" key={index}>
                  <div className="form-group mb-3 row">
                    <CommonInputFields
                      label={field?.label}
                      name={field?.name}
                      placeholder={field?.placeholder}
                      required={field?.isRequired}
                      type={field?.type}
                      errors={errors}
                      control={control}
                      disabled={field?.disabled}
                      {...(field?.type === 'checkbox' && {
                        text: field?.text
                      })}
                      {...(field?.name === 'level' && {
                        onChangeCustom: field?.onChangeCustom
                      })}
                      {...(field?.type === 'searchableDropdown' && {
                        labelKey: field?.labelKey,
                        valueKey: field?.valueKey,
                        options: field?.options,
                        onChangeHandler: field?.onChangeHandler,
                        optionMaxWidth: '400px',
                        readOnly: field?.disabled
                      })}
                    />
                  </div>
                </div>
              ))}

            <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={handleFormReset}
                disabled={createIsLoading || updateIsLoading || !isDirty}>
                {CLEAR}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={createIsLoading || updateIsLoading || !isDirty}>
                {title === CRUD_ACTION_TYPE.UPDATE ? UPDATE : SUBMIT}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateOrUpdateFinancialReportCaption;

