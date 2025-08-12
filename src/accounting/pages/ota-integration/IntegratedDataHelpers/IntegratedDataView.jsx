import React, {
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
  useEffect
} from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import CommonTooltip from '../../../components/common/CommonTooltip';
import { MdDelete, MdModeEditOutline, MdAdd, MdClose } from 'react-icons/md';
import { Button } from 'react-bootstrap';
import { deleteConfirmation } from '../../../../flight/helpers/swalConfirmations';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import useDelete from '../../../hooks/use-delete';
import { useForm } from 'react-hook-form';
import usePut from '../../../hooks/use-put.hook';
import usePost from '../../../hooks/use-post.hook';

import {
  UpdateOperationForm,
  UpdateVoucherTypeForm,
  UpdateVoucherTypeParticularForm,
  UpdateCOAParticularForm
} from './UpdateFormComponents';

import {
  ServicesColumn,
  OperationsColumn,
  VoucherTypesColumn,
  VoucherTypeAndParticularMapsColumns,
  ChartOfAccountAndParticularMapsColumns,
  //delete
  opsDeleteEndpoint,
  voucherTypeDeleteEndpoint,
  voucherTypeParticularDeleteEndpoint,
  COA_ParticularDeleteEndpoint,
  //update
  opsUpdateEndpoint,
  voucherTypeUpdateEndpoint,
  voucherTypeParticularUpdateEndpoint,
  COA_ParticularUpdateEndpoint,
  //create
  opsCreateEndpoint,
  voucherTypeCreateEndpoint,
  voucherTypeParticularCreateEndpoint,
  COA_ParticularCreateEndpoint
} from './IntegratedDataConfig';
import useAccessPermission from '../../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';

const getRandomId = () => {
  return Math.random().toString(36).substr(2, 9);
};

const EachRow = ({ name, value }) => {
  return (
    <div className="row align-items-center">
      <div className="col-6 fs-5">{`${name} => `}</div>
      <div className="col-6 fs-5">{value}</div>
    </div>
  );
};

const TreeNode = forwardRef(
  (
    {
      node,
      cols = [],
      level = 0,
      bgCol = '#E6E6FA',
      canModify = true,
      onExpand,
      refetch,
      addBtn = null,
      hasAddPermission = false,
      hasModifyPermission = false
    },
    ref
  ) => {
    const { hasPermission: hasOperationPermission } = useAccessPermission(
      AccountingComponentCode.CRUD_Operation
    );
    const { hasPermission: hasVoucherTypePermission } = useAccessPermission(
      AccountingComponentCode.CRUD_VoucherType
    );
    const { hasPermission: hasVoucherTypeParticularPermission } =
      useAccessPermission(AccountingComponentCode.CRUD_VoucherType_Particular);
    const { hasPermission: hasChartOfAccountParticularPermission } =
      useAccessPermission(AccountingComponentCode.CRUD_COA_Particular);

    const [expanded, setExpanded] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showUpdateForm, setShowUpdateForm] = useState(false);
    const nodeRef = useRef(null);
    const childNodeRefs = useRef([]);

    const getSchema = () =>
      yup.object({
        operationCode:
          (level === 0 && showCreateForm) || (level === 1 && showUpdateForm)
            ? yup
                .string()
                .trim()
                .required('Operation code is required')
                .max(10, 'Maximum 10 characters allowed')
            : yup.string().nullable()
      });

    const {
      // register,
      handleSubmit,
      reset,
      control,
      setValue,
      // getValues,
      // clearErrors,
      watch,
      formState: { errors }
    } = useForm({
      resolver: yupResolver(getSchema())
      // values: {
      // operationName: editableItem?.operationName,
      // serviceId: editableItem?.serviceId
      // }
    });

    useImperativeHandle(ref, () => ({
      scrollIntoView: () => {
        if (nodeRef.current) {
          nodeRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'end'
          });
        }
      }
    }));

    useEffect(() => {
      if (expanded && childNodeRefs.current.length > 0) {
        onExpand(childNodeRefs.current[0]);
      }
    }, [expanded]);

    const toggleExpanded = () => {
      setExpanded((prev) => !prev);
      setShowUpdateForm(false);
    };

    const levelDecider = (level) => {
      switch (level) {
        case 0:
          return 'Services';
        case 1:
          return 'Operations';
        case 2:
          return 'Voucher Types';
        case 3:
          return 'Voucher Types - Particular Map';
        case 4:
          return 'Default (Component)';
        default:
          return '';
      }
    };

    const booleanToString = (data) => {
      switch (data) {
        case true:
          return 'Yes';
        case false:
          return 'No';
        default:
          return data;
      }
    };

    const onSuccess = (message) => {
      notifySuccess(message);
      refetch();
    };

    const getEndPoint = () => {
      switch (level) {
        case 0:
          return { del: '', put: '', post: opsCreateEndpoint };
        case 1:
          return {
            del: opsDeleteEndpoint,
            put: opsUpdateEndpoint,
            post: voucherTypeCreateEndpoint
          };
        case 2:
          return {
            del: voucherTypeDeleteEndpoint,
            put: voucherTypeUpdateEndpoint,
            post: voucherTypeParticularCreateEndpoint
          };
        case 3:
          return {
            del: voucherTypeParticularDeleteEndpoint,
            put: voucherTypeParticularUpdateEndpoint,
            post: COA_ParticularCreateEndpoint
          };
        case 4:
          return {
            del: COA_ParticularDeleteEndpoint,
            put: COA_ParticularUpdateEndpoint,
            post: COA_ParticularDeleteEndpoint
          };

        default:
          return;
      }
    };

    const setInitialValues = () => {
      // console.log(node);
      reset();
      switch (level) {
        case 0:
          setValue('serviceId', node?.id);

          break;
        case 1:
          setValue('operationName', node?.operationName);
          setValue('operationCode', node?.operationCode);
          setValue('serviceId', node?.serviceId);
          setValue('id', node?.id);

          break;
        case 2:
          setValue('operationId', node?.operationId);
          setValue('voucherName', node?.voucherName);
          setValue('code', node?.code);
          setValue('voucherCategoryId', node?.voucherCategoryId);
          setValue('id', node?.id);

          break;
        case 3:
          setValue('operationId', node?.operationId);
          // setValue('transactionType', node?.transactionType);
          setValue('voucherParticularId', node?.voucherParticularId);
          setValue('voucherTypeId', node?.voucherTypeId);
          setValue('glIndicatorId', node?.glIndicatorId);
          setValue('postingKeyId', node?.postingKeyId);
          setValue('type', node?.postingKey?.type);
          setValue('isSPGL', node?.postingKey?.isSPGL);
          setValue('id', node?.id);
          setValue('isReceivedFromPayload', node?.isReceivedFromPayload);
          setValue('isUsingDefault', node?.isUsingDefault);
          setValue('defaultValue', node?.defaultValue);

          break;

        case 4:
          setValue('voucherParticularId', node?.voucherParticularId);
          setValue('chartOfAccountId', node?.chartOfAccountId);
          setValue('chartOfAccountName', node?.chartofAccount?.accName); //e
          setValue('chartOfAccountNumber', node?.chartofAccount?.accountNo); //e
          setValue('supplierId', node?.supplierId);
          setValue('chartOfParentAccountId', node?.chartOfParentAccountId);
          setValue(
            'chartOfParentAccountName',
            node?.chartOfParentAccount?.accName
          ); //e
          setValue(
            'chartOfParentAccountNumber',
            node?.chartOfParentAccount?.accountNo
          ); //e
          setValue(
            'isDefault',
            node?.isDefault === true ? 1 : node?.isDefault === false ? 2 : ''
          );
          setValue('id', node?.id);

          break;

        default:
          return;
      }
    };

    const prepareCreateForm = () => {
      reset();
      switch (level) {
        case 0:
          setValue('serviceId', node?.id);

          break;
        case 1:
          setValue('operationId', node?.id);

          break;
        case 2:
          setValue('voucherTypeId', node?.id);
          setValue('operationId', node?.operationId);

          break;
        case 3:
          setValue('voucherParticularId', node?.voucherParticularId);

          break;

        default:
          return;
      }
    };

    const { mutate, isLoading: delLoading } = useDelete(
      getEndPoint()?.del,
      onSuccess
    );

    const { mutate: updateMutation, isLoading: updateInProgress } = usePut(
      getEndPoint()?.put,
      onSuccess
    );

    const { mutate: addMutation, isLoading: additionInProgress } = usePost(
      getEndPoint()?.post,
      onSuccess
    );

    const transformPostDataForLevel2 = (originalData) => {
      return {
        voucherParticularListDtos: [
          {
            // transactionType: originalData?.transactionType,
            voucherParticularId: originalData?.voucherParticularId,
            glIndicatorId: !!originalData?.glIndicatorId
              ? originalData?.glIndicatorId
              : null,
            postingKeyId: originalData?.postingKeyId,
            isReceivedFromPayload: originalData?.isReceivedFromPayload,
            isUsingDefault: originalData?.isUsingDefault,
            defaultValue: originalData?.defaultValue,
            id: 0
          }
        ],
        deletedItems: [],
        voucherTypeId: originalData?.voucherTypeId,
        operationId: originalData?.operationId
      };
    };

    const transformDataForVoucherTypeParticularMap = (originalData) => {
      const {
        chartOfAccountName,
        chartOfAccountNumber,
        chartOfParentAccountName,
        chartOfParentAccountNumber,
        isDefault,
        ...rest
      } = originalData;
      return {
        isDefault: isDefault === 1,
        ...rest
      };
    };

    const onSubmit = (data) => {
      let formData = data;
      if (showCreateForm) {
        if (level === 2) formData = transformPostDataForLevel2(formData);
        if (level === 3) {
          formData = transformDataForVoucherTypeParticularMap(formData);
          formData = {
            addedItems: [{ ...formData, supplierId: 0 }],
            deletedItems: null
          };
        }
        addMutation(formData);
      } else {
        if (level === 4)
          formData = transformDataForVoucherTypeParticularMap(formData);
        updateMutation(formData);
      }
    };

    const handleDelete = () => {
      let id = node?.id;
      if (id && level === 4) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            const formData = {
              addedItems: null,
              deletedItems: [
                {
                  id: id,
                  accName: node?.chartofAccount?.accName,
                  chartOfAccountId: node?.chartofAccount?.accountNo,
                  chartOfParentAccountId:
                    node?.chartofAccount?.chartOfParentAccountId,
                  voucherParticularId: node?.voucherParticularId,
                  supplierId: node?.supplierId,
                  isDefault: node?.isDefault
                }
              ]
            };
            addMutation(formData);
          }
        });
      } else {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            mutate(id);
          }
        });
      }
    };

    const handleEdit = () => {
      setShowUpdateForm((prev) => !prev);
      setShowCreateForm(false);
      setInitialValues();
    };

    const handleCreate = () => {
      setShowCreateForm((prev) => !prev);
      setShowUpdateForm(false);
      prepareCreateForm();
    };

    return (
      <div
        ref={nodeRef}
        style={{
          display: 'flex',
          gap: '15px'
          // alignItems: 'center'
        }}>
        <div
          style={{
            background: bgCol ?? '',
            borderRadius: '5px',
            minWidth: level > 2 ? '600px' : '400px',
            maxWidth: level > 2 ? '700px' : '500px',
            marginBottom: '15px'
            // border: '1px solid red'
          }}
          className={`p-3`}>
          <div className="d-flex justify-content-between align-items-center">
            {/* {!(level >= 4) && ( */}
            <Button
              className="fs-4"
              onClick={toggleExpanded}
              size="sm"
              // variant="outline-primary"
              disabled={level === 4}
              style={
                {
                  // cursor: level === 4 ? '' : 'pointer',
                  // display: 'flex',
                  // flexDirection: 'column'
                }
              }>
              {level === 4 ? 'Final' : `Level : ${level + 1}`}
            </Button>
            {/* )} */}
            <strong className="mx-3 text-center">{levelDecider(level)}</strong>

            {hasModifyPermission && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center'
                }}>
                {canModify && (
                  <CommonTooltip text="Edit" placement={'bottom'}>
                    <button
                      onClick={handleEdit}
                      className={`btn shadow btn-xs sharp me-1`}
                      disabled={updateInProgress}
                      style={{
                        backgroundColor: 'var(--primary)'
                      }}>
                      <MdModeEditOutline color="white" size={16} />
                    </button>
                  </CommonTooltip>
                )}

                {level !== 4 && (
                  <CommonTooltip text="Delete" placement={'bottom'}>
                    <button
                      onClick={handleDelete}
                      className={`btn shadow btn-xs sharp me-1`}
                      disabled={delLoading}
                      style={{
                        backgroundColor: '#eb5757'
                      }}>
                      <MdDelete color="white" size={16} />
                    </button>
                  </CommonTooltip>
                )}
              </div>
            )}
          </div>

          <div
            style={{ border: '1px solid white', borderRadius: '5px' }}
            className="p-3 mt-3">
            <div className="row mb-2">
              <div className="col-6">
                <strong>Properties</strong>
              </div>
              <div className="col-6">
                <strong>Values</strong>
              </div>
            </div>

            {cols.length > 0 &&
              cols.map((col) => (
                <div key={getRandomId()} style={{}}>
                  {col.objectKey ? (
                    <EachRow
                      name={col.name}
                      value={booleanToString(
                        node[col.objectKey]?.[col.accessor]
                      )}
                    />
                  ) : (
                    <EachRow
                      name={col.name}
                      value={booleanToString(node[col.accessor])}
                    />
                  )}
                </div>
              ))}

            {addBtn && hasAddPermission && (
              <div className="d-flex justify-content-end">
                <CommonTooltip text={addBtn}>
                  <button
                    onClick={handleCreate}
                    className={`btn shadow sharp me-1`}
                    disabled={additionInProgress}
                    style={{
                      backgroundColor: showCreateForm
                        ? 'var(--danger)'
                        : 'var(--primary)',
                      borderRadius: '50%'
                    }}>
                    {showCreateForm ? (
                      <MdClose color="white" size={20} />
                    ) : (
                      <MdAdd color="white" size={20} />
                    )}
                  </button>
                </CommonTooltip>
              </div>
            )}
          </div>

          {level === 0 && (
            <>
              {showCreateForm && (
                <UpdateOperationForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  disabledArr={['serviceId']}
                  btn={'Add'}
                  errors={errors}
                />
              )}
            </>
          )}
          {level === 1 && (
            <>
              {showUpdateForm && (
                <UpdateOperationForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  loadingState={updateInProgress}
                  errors={errors}
                />
              )}
              {showCreateForm && (
                <UpdateVoucherTypeForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  disabledArr={['operationId']}
                  btn={'Add'}
                  loadingState={additionInProgress}
                />
              )}
            </>
          )}
          {level === 2 && (
            <>
              {showUpdateForm && (
                <UpdateVoucherTypeForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  loadingState={updateInProgress}
                />
              )}
              {showCreateForm && (
                <UpdateVoucherTypeParticularForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  setValue={setValue}
                  watch={watch}
                  disabledArr={['voucherTypeId', 'operationId']}
                  btn={'Add'}
                  loadingState={additionInProgress}
                />
              )}
            </>
          )}
          {level === 3 && (
            <>
              {showUpdateForm && (
                <UpdateVoucherTypeParticularForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  setValue={setValue}
                  watch={watch}
                  loadingState={updateInProgress}
                />
              )}
              {showCreateForm && (
                <UpdateCOAParticularForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  setValue={setValue}
                  btn={'Add'}
                  loadingState={additionInProgress}
                />
              )}
            </>
          )}
          {level === 4 && (
            <>
              {showUpdateForm && (
                <UpdateCOAParticularForm
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  control={control}
                  setValue={setValue}
                  loadingState={updateInProgress}
                />
              )}
            </>
          )}
        </div>

        {expanded && (
          <div>
            {node.operations?.map((operation, index) => (
              <TreeNode
                level={1}
                key={getRandomId()}
                node={operation}
                cols={OperationsColumn}
                bgCol={'#E8C1F8'}
                onExpand={onExpand}
                refetch={refetch}
                ref={(el) => (childNodeRefs.current[index] = el)}
                addBtn={'VCHR_Type'}
                hasAddPermission={hasVoucherTypePermission}
                hasModifyPermission={hasOperationPermission}
              />
            ))}
            {node.voucherTypes?.map((voucher, index) => (
              <TreeNode
                level={2}
                key={getRandomId()}
                node={voucher}
                cols={VoucherTypesColumn}
                bgCol={'#ABEBC6 '}
                onExpand={onExpand}
                refetch={refetch}
                ref={(el) => (childNodeRefs.current[index] = el)}
                addBtn={'VCHR_Typ_Prtclr'}
                hasAddPermission={hasVoucherTypeParticularPermission}
                hasModifyPermission={hasVoucherTypePermission}
              />
            ))}
            {node.voucherTypeAndParticularMaps?.map((voucherMap, index) => (
              <TreeNode
                level={3}
                key={getRandomId()}
                node={voucherMap}
                cols={VoucherTypeAndParticularMapsColumns}
                bgCol={'#1df1fc'}
                onExpand={onExpand}
                refetch={refetch}
                ref={(el) => (childNodeRefs.current[index] = el)}
                addBtn={'COA_Prtclr'}
                hasAddPermission={hasChartOfAccountParticularPermission}
                hasModifyPermission={hasVoucherTypeParticularPermission}
              />
            ))}

            {/* {node.voucherParticular?.chartOfAccountAndParticularMaps?.map(
              (chartMap, index) => ( */}

            {node?.defaultEntity &&
              Object?.entries(node?.defaultEntity)?.length > 0 && (
                <TreeNode
                  level={4}
                  key={getRandomId()}
                  node={node?.defaultEntity}
                  // node={chartMap}
                  cols={Object?.entries(node?.defaultEntity)?.map(
                    ([key, value], index) => ({ name: key, accessor: key })
                  )}
                  // cols={ChartOfAccountAndParticularMapsColumns}
                  bgCol={'#ffbd80'}
                  onExpand={onExpand}
                  refetch={refetch}
                  ref={(el) => (childNodeRefs.current[0] = el)}
                  // ref={(el) => (childNodeRefs.current[index] = el)}
                  hasModifyPermission={hasChartOfAccountParticularPermission}
                  canModify={false}
                />
              )}

            {/* )
            )} */}
          </div>
        )}
      </div>
    );
  }
);

const IntegratedDataView = ({ data, refetch }) => {
  const containerRef = useRef(null);
  const { hasPermission: hasOperationPermission } = useAccessPermission(
    AccountingComponentCode.CRUD_Operation
  );

  const handleNodeExpand = (nodeRef) => {
    if (nodeRef && nodeRef.scrollIntoView) {
      nodeRef.scrollIntoView();
    }
  };

  return (
    <div ref={containerRef} style={{ overflowX: 'auto' }}>
      {data.map((node) => (
        <TreeNode
          key={getRandomId()}
          node={node}
          cols={ServicesColumn}
          canModify={false}
          onExpand={handleNodeExpand}
          refetch={refetch}
          addBtn={'Operation'}
          hasAddPermission={hasOperationPermission}
        />
      ))}
    </div>
  );
};

export default IntegratedDataView;

