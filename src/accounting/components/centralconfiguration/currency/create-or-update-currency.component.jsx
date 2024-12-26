import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';

import { useForm } from 'react-hook-form';

// Internal Import

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import CurrencyList from '../../../utils/CurrencyList.json';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields, {
  CustomCheckbox
} from '../../common/CommonInputFields';
import CurrencyValidationSchema from '../validation/currency-validation-schema';

export const CreateorUpdateCurrency = ({
  closebtn,
  edititem,
  title,
  refetch
}) => {
  const currencyData = Object.entries(CurrencyList).map(([code, name]) => ({
    name: name,
    code: code
  }));

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(CurrencyValidationSchema),
    defaultValues: {
      currencyCode: '',
      currencySymbol: '',
      currencyUnitName: '',
      isActive: true
    },
    values: {
      currencyCode: edititem?.currencyCode || '',
      currencyName: edititem?.currencyName || '',
      currencySymbol: edititem?.currencySymbol || '',
      currencyUnitName: edititem?.currencyUnitName || '',
      currencySubUnitName: edititem?.currencySubUnitName || '',
      baseCurrYn: edititem?.baseCurrYn,
      isActive: edititem?.isActive ?? false
    }
  });

  const handleReset = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    closebtn();
    refetch();
    handleReset();
  };

  //post weekend
  const currencyApiEndpoint = API.AddCurrency;
  const { mutate, isLoading } = usePost(currencyApiEndpoint, onSuccess);

  //update weekend
  const CurrencyUpdateEndpoint = API.getupdateCurrency;
  const { mutate: CurrencyUpdate, isLoading: Isloading } = usePut(
    CurrencyUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(data);
    } else {
      data.id = edititem?.id;
      CurrencyUpdate(data);
    }
  };

  const getSelectedValue = (obj) => {
    setValue('currencyName', obj?.name ?? '', { shouldDirty: true });
    if (obj?.name) {
      clearErrors('currencyName');
    }

    const words = obj?.name.split(' ');
    const lastWord = words?.[words?.length - 1];
    setValue('currencyUnitName', lastWord ?? '', { shouldDirty: true });
    if (lastWord) {
      clearErrors('currencyUnitName');
    }
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row px-5 pt-3">
            {fields.map((item) => (
              <div className="col-6" key={item?.name}>
                {item?.name === 'isActive' && (
                  <CustomCheckbox
                    name={item?.name}
                    control={control}
                    text={item?.label}
                  />
                )}

                <CommonInputFields
                  label={item?.label}
                  name={item?.name}
                  placeholder={item?.placeholder}
                  required={item?.isRequired}
                  type={item?.type}
                  control={control}
                  errors={errors}
                  {...(item?.type === 'dropdown' && {
                    dataLabel: 'code',
                    dataValue: 'code',
                    options: currencyData,
                    getSelectedValue: getSelectedValue
                  })}
                />
              </div>
            ))}

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={handleReset}
                disabled={!isDirty}>
                {FORM_TEXTS.CLEAR}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={!isDirty}>
                {title === CRUD_ACTION_TYPE.UPDATE
                  ? FORM_TEXTS.UPDATE
                  : FORM_TEXTS.SUBMIT}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const fields = [
  {
    label: 'Currency code',
    name: 'currencyCode',
    type: 'dropdown',
    placeholder: 'Select Currency code',
    isRequired: true
  },
  {
    label: 'Currency name',
    name: 'currencyName',
    type: 'text',
    placeholder: 'Enter Currency name',
    isRequired: true
  },
  {
    label: 'Unit',
    name: 'currencyUnitName',
    type: 'text',
    placeholder: 'Enter Unit Name',
    isRequired: true
  },
  {
    label: 'Sub Unit',
    name: 'currencySubUnitName',
    type: 'text',
    placeholder: 'Enter Currency Sub Unit Name',
    isRequired: true
  },
  {
    label: 'Symbol',
    name: 'currencySymbol',
    type: 'text',
    placeholder: 'Enter Currency Symbol',
    isRequired: false
  },
  {
    label: 'Active',
    name: 'isActive'
  }
];
