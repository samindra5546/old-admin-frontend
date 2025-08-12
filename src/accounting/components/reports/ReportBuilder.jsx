import React, { Fragment, useEffect, useRef, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../common/CommonCardHeader';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import SearchModal from '../common/SearchModal';
import CommonInputFields from '../common/CommonInputFields';
import usePost from '../../hooks/use-post.hook';
import {
  notifySuccess,
  notifyWarning
} from '../../../flight/components/SharedLayouts/Toaster';
import { ReportType } from '../../utils/constants';

import ReportBuilderTableColForm from './ReportBuilderTableColForm';

const ReportBuilder = () => {
  const { control: testControl, watch: testWatch } = useForm({
    defaultValues: { reportType: 1 }
  });

  // #region Dropdown options & API call

  const { data, refetch } = useGET(
    `${API.GetFinancialReportMappedData}?reportType=${testWatch('reportType')}`,
    {},
    !!testWatch('reportType')
  );

  const { data: availableOperations } = useGET(
    API.GetDropdownForArithmeticOperation
  );

  const { data: availableForMapWith } = useGET(API.GetDropdownForMapWith);
  const availableForMapWithOptions =
    availableForMapWith?.data?.map((item) => ({
      ...item
    })) || [];

  const { data: availableCaptions } = useGET(
    `${API.frc_dropdown_for_captions__api}?reportType=${testWatch('reportType')}`,
    {},
    !!testWatch('reportType')
  );
  const availableCaptionsOptions = availableCaptions?.data?.map((item) => ({
    ...item,
    name: `${item?.name} (${item?.code})`
  }));

  const reportTypeOptions = [
    {
      id: ReportType.Balance,
      name: 'Balance Sheet Report'
    },
    {
      id: ReportType.Income,
      name: 'Income Statement Report'
    },
    {
      id: ReportType.CashFlow,
      name: 'Cash Flow Report'
    }
  ];

  // #endregion

  const [showModal, setShowModal] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [curCaption, setCurCaption] = useState({});
  const [deletedRows, setDeletedRows] = useState([]);

  const { reset, control, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      rows: {},
      deletedItems: []
    }
  });

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const formReset = () => {
    setDeletedRows([]);
    reset();
  };

  const onSuccess = (message) => {
    formReset();
    refetch();
    notifySuccess(message);
  };

  //Add Map
  const AddMap = API.AddFinancialReportMappedData;
  const { mutate, isLoading: addInProgress } = usePost(AddMap, onSuccess);

  const getItemFromParentGlTable = (data, item) => {
    const [currentRow, rowIndex, itemId, fieldIndex] =
      curParentGLCodeName.split('.');
    // .map(Number);
    const selectedItem = `${currentRow}.${rowIndex}.${itemId}.${fieldIndex}`;
    if (data?.accountNo) {
      setValue(`${selectedItem}.accParent`, data?.accountNo);
      setValue(`${selectedItem}.accName`, data?.accName);
      setValue(`${selectedItem}.chartOfAccountId`, data?.id);
      setValue(`${selectedItem}.financialReportCaptionId`, item?.id);
    }
  };

  const onSubmit = (data) => {
    const addedItems = [];

    Object.entries(data.rows || {}).forEach(([index, itemsById]) => {
      Object.entries(itemsById).forEach(([itemId, rows]) => {
        rows.forEach((row) => {
          const financialReportCaptionId = Number(itemId) || null;
          const mapWith = Number(row.mapWith) || null;
          const arithmeticOperation = Number(row.arithmeticOperation) || null;
          const mappedFinancialReportCaptionId =
            Number(row.mappedFinancialReportCaptionId) || null;
          const chartOfAccountId = Number(row.chartOfAccountId) || null;

          const hasValidMap =
            (chartOfAccountId && !mappedFinancialReportCaptionId) ||
            (!chartOfAccountId && mappedFinancialReportCaptionId);

          if (
            financialReportCaptionId &&
            mapWith &&
            arithmeticOperation &&
            hasValidMap
          ) {
            addedItems.push({
              mappedFinancialReportCaptionId:
                mappedFinancialReportCaptionId > 0
                  ? mappedFinancialReportCaptionId
                  : null,
              financialReportCaptionId,
              chartOfAccountId: chartOfAccountId > 0 ? chartOfAccountId : null,
              mapWith,
              arithmeticOperation
            });
          }
        });
      });
    });

    const payload = {
      addedItems,
      deletedItems: deletedRows?.length > 0 ? deletedRows : []
    };

    if (
      payload?.addedItems?.length === 0 &&
      payload?.deletedItems?.length === 0
    ) {
      notifyWarning('Can not submit empty data!');
      return;
    } else mutate(payload);
  };

  const currentRef = useRef(null);

  return (
    <>
      <PageTitle
        motherMenu={`Report Configuration`}
        activeMenu={`Report Builder`}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Report Builder configuration'}
              disabledFilter
              disabledAdd
              enableExport={false}
            />

            <div className="card-body">
              <div className="row">
                <div className="col-6">
                  <CommonInputFields
                    label={'Report Type'}
                    type={'searchableDropdown'}
                    options={reportTypeOptions}
                    name={`reportType`}
                    control={testControl}
                    onChangeHandler={formReset}
                  />
                </div>
              </div>
            </div>

            <div className="form-validation">
              <form
                className="form-valide"
                action="#"
                method="post"
                onSubmit={handleSubmit(onSubmit)}>
                <div className="table-responsive">
                  <table className="table table-responsive">
                    <thead className="text-center thead-primary">
                      <tr>
                        <th>Level</th>
                        <th>Mappings</th>
                      </tr>
                    </thead>
                    <tbody>
                      <RenderTableRows
                        items={data?.data}
                        control={control}
                        watch={watch}
                        setValue={setValue}
                        availableForMapWithOptions={
                          availableForMapWithOptions || []
                        }
                        availableOperations={availableOperations?.data || []}
                        availableCaptionsOptions={
                          availableCaptionsOptions || []
                        }
                        setShowModal={setShowModal}
                        setCurCaption={setCurCaption}
                        setCurParentGLCodeName={setCurParentGLCodeName}
                        deletedRows={deletedRows}
                        setDeletedRows={setDeletedRows}
                      />
                    </tbody>
                  </table>
                </div>

                <div
                  className="d-flex align-items-center justify-content-center gap-3"
                  style={{ ...floatingButtonStyle }}>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={formReset}
                    disabled={addInProgress}>
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={addInProgress}>
                    Submit
                  </Button>
                </div>
              </form>

              <SearchModal
                show={showModal}
                onClose={handleCloseModal}
                size={'lg'}
                criteria={'c'}
                getItemFromParentGlTable={(data) =>
                  getItemFromParentGlTable(data, curCaption)
                }
                hasScrollAnimation={false}
                status={true}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReportBuilder;

const RenderTableRows = ({ items, control, watch, setValue, ...rest }) => {
  return (
    <>
      {items?.map((item, index) => (
        <Fragment key={item.id}>
          <tr>
            <td
              style={{
                ...levelStyle[item.level]
              }}
              className="text-center">
              <strong className="fs-4">Level {item.level}</strong>
            </td>
            <td className="py-3 text-wrap px-5">
              <ReportBuilderTableColForm
                item={item}
                index={index}
                control={control}
                watch={watch}
                setValue={setValue}
                {...rest}
              />
            </td>
          </tr>

          {item.financialReportCaptions?.length > 0 && (
            <RenderTableRows
              items={item.financialReportCaptions}
              control={control}
              watch={watch}
              setValue={setValue}
              {...rest}
            />
          )}
        </Fragment>
      ))}
    </>
  );
};

const floatingButtonStyle = {
  position: 'fixed',
  bottom: '4rem',
  right: '2rem',
  zIndex: 9999,
  backgroundColor: '#fff',
  padding: '0.625rem 2rem',
  borderRadius: '0.625rem',
  boxShadow: '0 0 10px rgba(0,0,0,0.1)',
  border: '1px solid var(--primary)'
};

// export const levelStyle = {
//   1: { backgroundColor: '#6c757d', color: '#fff' },
//   2: { backgroundColor: '#adb5bd', color: '#fff' },
//   3: { backgroundColor: '#e9ecef', color: '#000' },
//   4: { backgroundColor: '#918383', color: '#fff' }
// };

// export const levelStyle = {
//   1: { backgroundColor: '#272757', color: '#fff' },
//   2: { backgroundColor: '#8686ac', color: '#fff' },
//   3: { backgroundColor: '#505081', color: '#fff' },
//   4: { backgroundColor: '#0f0e47', color: '#fff' }
// };

// export const levelStyle = {
//   1: { backgroundColor: '#6a89a7', color: '#fff' },
//   2: { backgroundColor: '#bdddfc', color: '#000' },
//   3: { backgroundColor: '#88bdf2', color: '#fff' },
//   4: { backgroundColor: '#384959', color: '#fff' }
// };

// export const levelStyle = {
//   1: { backgroundColor: '#c6c0b9', color: '#000' },
//   2: { backgroundColor: '#705e46', color: '#fff' },
//   3: { backgroundColor: '#d6b588', color: '#fff' },
//   4: { backgroundColor: '#422701', color: '#fff' }
// };

export const levelStyle = {
  1: { backgroundColor: '#b3ebf2', color: '#000' },
  2: { backgroundColor: '#85d1db', color: '#000' },
  3: { backgroundColor: '#b6f2d1', color: '#000' },
  4: { backgroundColor: '#c9edf2', color: '#000' }
};

