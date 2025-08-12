import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePut from '../../../hooks/use-put.hook';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonFormLayout from '../../common/CommonFormLayout';
import CommonInputFields from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import { SubParentGlValidationSchemaForUpdate } from '../validation/sub-parent-gl-validation-schema';

function UpdateByModalSubGl({ editData, onClose, refetch }) {
  const [showModal, setShowModal] = useState(false);
  const [showReconFor, setShowReconFor] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchemaForUpdate),
    values: {
      id: editData?.id,
      accParent: editData?.accParent ?? '',
      accName: editData?.accName ?? '',
      accountNo: editData?.accountNo ?? '',
      chartOfParentAccountId: editData?.chartOfParentAccountId ?? '',
      accStatus: editData?.accStatus ?? true,
      accLevel: editData?.accLevel ?? '',
      accParentName: editData?.accParentName ?? '',
      accCurrCode: editData?.accCurrCode ?? '',
      accTypeId: editData?.accTypeId ?? '',
      allowAutoTransaction: editData?.allowAutoTransaction ?? true,
      allowManualTransaction: editData?.allowManualTransaction ?? true,
      statementType: editData?.statementType ?? '',
      currencyInformationId: editData?.currencyInformationId ?? '',
      description: editData?.description ?? '',
      isOpenItem: editData?.isOpenItem ?? true,
      isReconGL: editData?.isReconGL ?? false,
      openingBalance: editData?.openingBalance ?? '',
      openingBalanceDate: editData?.openingBalanceDate ?? '',
      reconGLFor: editData?.reconGLFor || '',
      cfsparentId: editData?.cfsparentId || null,
      accountCategoryId: editData?.accountCategoryId || null
    }
  });

  const isReconAccount = watch('isReconGL');

  useEffect(() => {
    if (isReconAccount) {
      setValue('allowManualTransaction', false, { shouldDirty: true });
      setValue('reconGLFor', editData?.reconGLFor ?? '', { shouldDirty: true });
      setShowReconFor(true);
    } else {
      setValue(
        'allowManualTransaction',
        editData?.allowManualTransaction ?? true,
        { shouldDirty: true }
      );
      setValue('reconGLFor', '', { shouldDirty: true });
      setShowReconFor(false);
    }
  }, [isReconAccount]);

  const { data: ReconGLForDD } = useGET(API.RECON_GL_FOR_DD);

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    onClose();
  };

  const { mutate, isLoading } = usePut(API.UpdateChartOfAccount, onSuccess);

  const _handleSubmit = (data) => {
    const formData = {
      ...data,
      statementType: parseInt(data?.statementType) ?? 0
    };
    mutate(formData);
  };

  const getSelectedValueParentGlName = (obj) => {
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const getItemFromParentGlTable = (obj) => {
    setValue('accParent', obj?.accountNo, { shouldDirty: true });
    setValue('chartOfParentAccountId', obj?.id, { shouldDirty: true });
    setValue('accParentName', obj?.accName, { shouldDirty: true });
    obj?.accLevel &&
      setValue('accLevel', parseInt(obj?.accLevel) + 1, { shouldDirty: true });
  };

  const fields = [
    {
      label: 'Parent GL Code',
      name: 'accParent',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      placeholder: 'Enter Parent GL code',
      required: true
    },
    {
      label: 'GL Name',
      name: 'accName',
      type: 'text',
      placeholder: 'Enter GL Name',
      // disabled: true,
      required: true
    },
    {
      label: 'Parent Name',
      name: 'accParentName',
      type: 'text',
      placeholder: 'Enter GL Name',
      disabled: true,
      required: true
    },
    {
      label: 'GL Code',
      name: 'accountNo',
      type: 'text',
      placeholder: 'GL code',
      required: true,
      disabled: true
    },
    {
      label: 'Account Type',
      name: 'accTypeId',
      type: 'dropdown',
      placeholder: 'Account Type',
      required: true,
      asyncOptionsUrl: API.GetDropdownForAccTypes,
      dataLabel: 'name',
      dataValue: 'id',
      disabled: true
    },
    {
      label: 'GL Level',
      name: 'accLevel',
      type: 'text',
      disabled: true,
      placeholder: 'GL level',
      required: false
    },
    {
      label: 'Currency',
      name: 'accCurrCode',
      type: 'dropdown',
      asyncOptionsUrl: API.currencydropdownyear,
      dataLabel: 'code',
      dataValue: 'code',
      placeholder: 'Currency',
      required: true,
      disabled: true
    },
    {
      label: 'Manual Transaction',
      name: 'allowManualTransaction',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Recon Account',
      name: 'isReconGL',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Auto Transaction',
      name: 'allowAutoTransaction',
      type: 'booleanRadio',
      required: true
    },
    {
      label: 'Recon For',
      name: 'reconGLFor',
      type: 'dropdown',
      placeholder: 'Recon For',
      dataLabel: 'name',
      dataValue: 'code',
      options: ReconGLForDD?.data
    },
    {
      label: 'Status',
      name: 'accStatus',
      type: 'status',
      required: true
    },
    {
      label: 'Open Item',
      name: 'isOpenItem',
      type: 'booleanRadio'
    },
    {
      label: 'Statement Type',
      name: 'statementType',
      type: 'dropdown',
      placeholder: 'Select One',
      required: true,
      disabled: true,
      dataLabel: 'name',
      dataValue: 'id',
      options: [
        { name: 'Income Statement', id: 1 },
        { name: 'Balance Sheet', id: 2 }
      ]
    },
    {
      label: 'Description',
      name: 'description',
      type: 'textarea',
      placeholder: 'Enter Description'
    }
  ];

  return (
    <CommonFormLayout closebtn={onClose} title={'Update General Ledger'}>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((field) => (
                <Col xs={12} sm={6} key={field?.name}>
                  {field?.name === 'reconGLFor' ? (
                    <CommonInputFields
                      label={field?.label}
                      errors={errors}
                      type={field?.type}
                      name={field?.name}
                      placeholder={field?.placeholder}
                      control={control}
                      dataLabel={field?.dataLabel}
                      dataValue={field?.dataValue}
                      options={field?.options}
                      {...(showReconFor
                        ? { required: true, disabled: false }
                        : { required: false, disabled: true })}
                    />
                  ) : field?.name === 'allowManualTransaction' ? (
                    <CommonInputFields
                      label={field?.label}
                      errors={errors}
                      type={field?.type}
                      name={field?.name}
                      control={control}
                      required={field?.required}
                      {...(showReconFor
                        ? { disabled: true }
                        : { disabled: false })}
                    />
                  ) : (
                    <div className="position-relative">
                      <CommonInputFields
                        label={field?.label}
                        errors={errors}
                        type={field?.type}
                        name={field?.name}
                        control={control}
                        {...field}
                        {...(field?.name === 'accParent' && {
                          asyncOptionsUrl:
                            API.ChartOfParentAccountGetByGLCodeAndTypeId +
                            `?isActive=true&currencyInformationId=${
                              editData?.currencyInformationId ?? ''
                            }&typeId=${editData?.accTypeId ?? ''}&glCode=`,
                          getSelectedValue: getSelectedValueParentGlName
                        })}
                      />
                      {field?.name === 'accParent' && (
                        <Button
                          className="position-absolute top-0 p-1"
                          variant="primary"
                          style={{ padding: 0, left: '94%' }}>
                          <BiSearch
                            size={25}
                            onClick={() => {
                              setShowModal(true);
                            }}
                          />
                        </Button>
                      )}
                    </div>
                  )}
                </Col>
              ))}
            </Row>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={() => reset()}
                disabled={!isDirty}>
                {FORM_TEXTS.CLEAR}
              </button>

              <Button
                type="submit"
                variant="primary"
                className="mt-2"
                disabled={!isDirty}>
                {FORM_TEXTS.UPDATE}
              </Button>
            </div>
          </form>

          <SearchModal
            show={showModal}
            onClose={handleCloseModal}
            size={'lg'}
            criteria={'p'}
            getItemFromParentGlTable={getItemFromParentGlTable}
            status={true}
          />
        </div>
      </div>
    </CommonFormLayout>
  );
}

export default UpdateByModalSubGl;

