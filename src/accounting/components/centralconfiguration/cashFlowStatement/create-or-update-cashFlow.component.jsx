import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';

import { useForm } from 'react-hook-form';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { isEmptyObject } from '../../../utils/commonFunc';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields from '../../common/CommonInputFields';
import CashFlowValidationSchema from '../validation/cashFlow-validation-schema';

export const CreateOrUpdateCashFlow = ({
  title,
  refetch,
  editItem,
  closeBtn
}) => {
  const initialValues = {
    code: '',
    caption: '',
    isActive: true,
    level: '',
    order: '',
    parentId: ''
  };

  const {
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    setError,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(CashFlowValidationSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editItem)
      ? initialValues
      : {
          code: editItem?.code,
          caption: editItem?.caption,
          level: editItem?.level || '',
          parentId: editItem?.parentId,
          order: editItem?.order,
          isActive: editItem?.isActive,
          id: editItem?.id
        }
  });

  const level = watch('level');

  const getSelectedValue = (obj) => {
    if (!obj) return;
    setValue('parentId', obj?.id, { shouldDirty: true });
  };

  // when create operation
  useEffect(() => {
    if (isEmptyObject(editItem)) {
      if (!level) {
        setValue('parentId', '', { shouldDirty: true });
      }
    }
  }, [isEmptyObject(editItem) && level]);

  //when update operation
  useEffect(() => {
    if (parseInt(editItem?.level) === parseInt(level)) {
      setValue('level', editItem?.level, { shouldDirty: true });
    }
  }, [!isEmptyObject(editItem) && level]);

  // Get Valid Caption Parent
  const captionParent = API.GetCaptionParent;
  const { data: parentData } = useGET(
    `${captionParent}/${level}`,
    null,
    level > 1 ? true : false
  );

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closeBtn();
  };

  //Add caption
  const AddCaption = API.AddCaptions;
  const { mutate, isLoading } = usePost(AddCaption, onSuccess);

  //update caption
  const UpdateCaption = API.UpdateCaptions;
  const { mutate: CFS_Update, isLoading: updateInProgress } = usePut(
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
      level: Number(data?.level),
      parentId: Number(data?.parentId),
      order: Number(data?.order),
      isActive: Boolean(data?.isActive)
    };

    let formSubmit = {};

    if (Number(level) === 1 && title !== CRUD_ACTION_TYPE.UPDATE) {
      const { id, parentId, ...filteredData } = formData;
      formSubmit = filteredData;
    } else if (Number(level) > 1 && title !== CRUD_ACTION_TYPE.UPDATE) {
      const { id, ...filteredData } = formData;
      formSubmit = filteredData;
    } else formSubmit = formData;

    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(formSubmit);
    } else {
      CFS_Update(formSubmit);
    }
  };

  // form texts
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  // fields
  const fields = [
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code',
      isRequired: true
    },
    {
      label: 'Caption',
      name: 'caption',
      type: 'text',
      placeholder: 'Enter Caption',
      isRequired: true
    },
    {
      label: 'Level',
      name: 'level',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true
    },
    {
      label: 'Parent',
      name: 'parentId',
      type: 'dropdown',
      placeholder: 'Select one',
      isRequired: false,
      dataLabel: 'name',
      dataValue: 'id',
      options: parentData?.data ?? [],
      getSelectedValue: getSelectedValue
    },
    {
      label: 'Order',
      name: 'order',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Status',
      type: 'status',
      isRequired: true
    }
  ];

  return (
    <div className="card-body">
      <div className="form-validation px-5 pt-3">
        <form
          className="form-valide"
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
                      {...(field?.type === 'dropdown' && {
                        dataLabel: 'name',
                        dataValue: 'id',
                        options: parentData?.data ?? [],
                        getSelectedValue: getSelectedValue
                      })}
                      control={control}
                      errors={errors}
                    />
                  </div>
                </div>
              ))}

            <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={() => reset()}
                disabled={!isDirty}>
                {CLEAR}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={!isDirty}>
                {title === CRUD_ACTION_TYPE.UPDATE ? UPDATE : SUBMIT}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
