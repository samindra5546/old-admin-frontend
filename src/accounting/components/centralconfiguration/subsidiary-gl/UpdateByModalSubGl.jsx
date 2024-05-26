import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePut from '../../../hooks/use-put.hook';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonFormLayout from '../../common/CommonFormLayout';
import CommonInputFields from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import { SubParentGlValidationSchemaForUpdate } from '../validation/sub-parent-gl-validation-schema';

function UpdateByModalSubGl({ editData, onClose, refetch }) {
  const [showModal, setShowModal] = useState(false);
  console.log('Edit Data', editData);

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchemaForUpdate),
    values: {
      id: editData?.id,
      accParent: editData?.accParent,
      accName: editData?.accName,
      accountNo: editData?.accountNo,
      chartOfParentAccountId: editData?.chartOfParentAccountId,
      accStatus: editData?.accStatus,
      allowManualTransaction: editData?.allowManualTransaction,
      allowAutoTransaction: editData?.allowAutoTransaction,
      accLevel: editData?.accLevel,
      accParentName: editData?.accParentName,
      cfsparentId: editData?.cfsparentId,
      accCurrCode: editData?.accCurrCode,
      accTypeId: editData?.accTypeId,
      accountCategoryId: editData?.accountCategoryId
    }
  });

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
    mutate(data);
  };
  const getSelectedValueParentGlName = (obj) => {
    setValue('chartOfParentAccountId', obj?.id);
    setValue('accParentName', obj?.accName);
    obj?.accLevel && setValue('accLevel', parseInt(obj?.accLevel) + 1);
  };
  const getSelectedValueAccountId = (obj) => {
    setValue('accountCategoryId', obj?.id);
  };

  const getItemFromParentGlTable = (obj) => {
    console.log(obj);
    setValue('accParent', obj?.accountNo);
  };
  return (
    <CommonFormLayout closebtn={onClose} title={'Update Subsidiary Ledger'}>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((field) => (
                <Col xs={12} sm={6} key={field?.name}>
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
                      {...(field?.name === 'accountCategoryId' && {
                        getSelectedValue: getSelectedValueAccountId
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
                </Col>
              ))}
            </Row>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                {FORM_TEXTS.UPDATE}
              </Button>

              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={() => reset({ ...editData })}>
                {FORM_TEXTS.CLEAR}
              </button>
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
    label: 'GL Code',
    type: 'text',
    name: 'accountNo',
    placeholder: 'GL code',
    disabled: true
  },
  {
    label: 'Parent GL Name',
    name: 'accParentName',
    type: 'text',
    placeholder: 'Parent GL Name',
    required: false,
    disabled: true
  },
  {
    label: 'Subsidiary Ledger',
    name: 'accName',
    type: 'text',
    placeholder: 'Subsidiary Ledger',
    disabled: false,
    required: false
  },
  {
    label: 'Account Category',
    name: 'accountCategoryId',
    type: 'dropdown',
    placeholder: 'Account Category',
    required: false,
    asyncOptionsUrl: API.DropdownForAccount,
    dataLabel: 'name',
    dataValue: 'id'
  },
  {
    label: 'Cash Flow Caption',
    name: 'cfsparentId',
    type: 'dropdown',
    placeholder: 'Select Cash Flow',
    required: true,
    asyncOptionsUrl: API.GetDropdownForCFSParentDetails,
    dataLabel: 'name',
    dataValue: 'id'
  },

  {
    label: 'Currency',
    name: 'accCurrCode',
    type: 'text',
    asyncOptionsUrl: API.currencydropdownyear,
    dataLabel: 'code',
    dataValue: 'code',
    placeholder: 'Currency',
    disabled: true
  },

  {
    label: 'Account Type',
    name: 'accTypeId',
    type: 'dropdown',
    placeholder: 'Select Account Type',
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
    label: 'Manual Transaction',
    name: 'allowManualTransaction',
    placeholder: 'Check Status',
    type: 'booleanRadio'
  },

  {
    label: 'Status',
    name: 'accStatus',
    placeholder: 'Check Status',
    type: 'status'
  },

  {
    label: 'Auto Transaction',
    name: 'allowAutoTransaction',
    placeholder: 'Check Status',
    type: 'booleanRadio'
  }
];

