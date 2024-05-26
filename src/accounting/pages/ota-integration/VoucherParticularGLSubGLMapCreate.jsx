import React, { Fragment, useState } from 'react';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import CommonInputFields from '../../components/common/CommonInputFields';
import { BiSearch } from 'react-icons/bi';
import { Button } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';
import SearchModal from '../../components/common/SearchModal';
import useGET from '../../hooks/use-get.hook';
import { useForm, Controller } from 'react-hook-form';
import Select from 'react-select';
import { API } from '../../api/endpoints';
import { allowOnlyIntegerNumber } from '../../utils/commonFunc';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useNavigate } from 'react-router-dom';
import {
  notifyWarning,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import usePost from '../../hooks/use-post.hook';
// import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';

const ServiceTable = ({
  serviceData,
  register,
  errors,
  control,
  setValue,
  setShowModal,
  setCurParentGLCodeName,
  isParticularLoading,
  isParentGl,
  currentTab,
  setSupplier
}) => {
  if (!serviceData || serviceData.length === 0)
    return isParticularLoading ? (
      <TableNoDataFound title="Loading ..." messageType="primary" />
    ) : (
      <TableNoDataFound />
    );

  const groupWiseServiceData = serviceData.reduce((result, currentItem) => {
    const { voucherParticularName, serviceName, voucherParticularCode } =
      currentItem || {};

    if (!result[serviceName]) {
      result[serviceName] = [];
    }

    if (result[serviceName]?.some((item) => item === voucherParticularName)) {
      return result;
    }

    result[serviceName].push(
      voucherParticularName + '(' + voucherParticularCode + ')'
    );

    return result;
  }, {});

  const groupWiseServiceDataList = Object.keys(groupWiseServiceData ?? {});
  const groupWiseServiceDataLength = groupWiseServiceDataList?.length ?? 0;

  // render group-wise services
  const _dataRow = groupWiseServiceDataList?.map((service, index) => {
    const serviceName = service;

    const _parentServiceList = groupWiseServiceData?.[service];
    const _parentServiceListLength =
      groupWiseServiceData?.[service]?.length ?? 0;
    return (
      <Fragment key={service}>
        <tr key={service}>
          <td
            className="px-3 text-xl"
            style={{ paddingTop: index === 0 ? '10px' : '0px' }}>
            {currentTab === FLIGHT_TAB_NAME ? (
              <h5>Supplier:</h5>
            ) : (
              <h5>Service: {serviceName}</h5>
            )}
          </td>

          {currentTab === FLIGHT_TAB_NAME && (
            <td
              className="px-3 text-xl"
              style={{ paddingTop: index === 0 ? '10px' : '0px' }}>
              <div className="mb-3">
                {/* <ReactSelectInputController
                  control={control}
                  name={`${index}.supplierId`}
                  options={
                    MockSupplier?.map((item) => ({
                      id: item.id,
                      name: item.name
                    })) ?? []
                  }
                /> */}

                <Controller
                  control={control}
                  name="supplierID"
                  defaultValue={null}
                  render={({ field: { onChange, value, ref } }) => {
                    const selectedOpn = MockSupplier?.find(
                      (e) => value === e?.id
                    );

                    return (
                      <Select
                        inputRef={ref}
                        inputId="val-supplierID"
                        options={MockSupplier}
                        getOptionLabel={(option) => option?.name}
                        getOptionValue={(option) => option?.id}
                        onChange={(e) => {
                          onChange(e.id);
                          setSupplier(e.id);
                        }}
                        value={selectedOpn ?? null}
                        classNamePrefix="select"
                        placeholder="Select Supplier"
                        style={{
                          lineHeight: '35px',
                          color: '#7e7e7e',
                          paddingLeft: ' 15px'
                        }}
                      />
                    );
                  }}
                />
              </div>
            </td>
          )}
        </tr>

        {_parentServiceListLength > 0 &&
          _parentServiceList?.map((item, i) => (
            <tr key={i}>
              <td className="px-3">
                <input
                  {...register(`${index}.${i}.voucherParticularId`)}
                  type="hidden"
                  value={serviceData?.[i]?.voucherParticularId}
                />
                {item}
              </td>

              <td className="px-3">
                <div className="position-relative">
                  <CommonInputFields
                    errors={errors}
                    type={'autocomplete'}
                    placeholder={
                      isParentGl ? 'Enter GL Code' : 'Enter Sub Ledger Code'
                    }
                    name={`${index}.${i}.accParent`}
                    control={control}
                    asyncOptionsUrl={
                      (isParentGl
                        ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                        : API.GlCode) + `?isActive=true&glCode=`
                    }
                    getSelectedValue={(data) => {
                      // console.log(data);

                      if (isParentGl) {
                        // setValue(`${index}.voucherParticularId`, voucher?.voucherParticularId);
                        setValue(`${index}.${i}.accName`, data?.accName);
                        setValue(
                          `${index}.${i}.chartOfParentAccountId`,
                          data?.id
                        );
                        setValue(`${index}.${i}.supplierId`, 0);
                        setValue(`${index}.${i}.isDefault`, true);
                      } else {
                        //   setValue(`${index}.${i}.accParent`, data?.accountNo);

                        setValue(`${index}.${i}.chartOfAccountId`, data?.id);
                        // setValue(`${index}.accountNo`, obj?.accountNo);
                        // setValue(`${index}.voucherParticularId`, voucher?.voucherParticularId);
                        setValue(`${index}.${i}.accName`, data?.accName);
                        setValue(
                          `${index}.${i}.chartOfParentAccountId`,
                          data?.chartOfParentAccountId
                        );
                        setValue(`${index}.${i}.supplierId`, 0);
                        setValue(`${index}.${i}.isDefault`, true);
                      }
                    }}
                    // onKeyPress={allowOnlyIntegerNumber}
                    inputDisable={true}
                    dataLabel={'accountNo'}
                    dataValue={'accountNo'}
                  />
                  <Button
                    className="position-absolute top-0 p-2"
                    variant="outline-primary"
                    style={{ right: 0 }}>
                    <BiSearch
                      size={25}
                      onClick={() => {
                        setShowModal(true);
                        setCurParentGLCodeName(`${index}.${i}.accParent`);
                      }}
                    />
                  </Button>
                </div>
              </td>

              <td className="px-3">
                <CommonInputFields
                  errors={errors}
                  type={'text'}
                  name={`${index}.${i}.accName`}
                  control={control}
                  placeholder={isParentGl ? 'GL Name' : 'Sub Ledger Name'}
                  disabled
                />
              </td>

              <td className="px-3">
                <CommonInputFields
                  errors={errors}
                  type={'dropdown'}
                  name={`${index}.${i}.isDefault`}
                  control={control}
                  dataLabel="name"
                  dataValue="value"
                  options={isDefaultOptions}
                  placeholder="Select One"
                  // {...register(`${index}.${i}.isDefault`)}
                />
                {/* <div className='mt-0'>
                  <select
                    name={`${index}.${i}.isDefault`}
                    className="form-select"
                    onChange={(e) => {
                      setValue(`${index}.${i}.isDefault`, e.target.value);
                    }}>
                    <option value={true}>Yes</option>
                    <option value={false}>No</option>
                  </select>
                </div> */}
              </td>
            </tr>
          ))}

        {(index + 1 !== groupWiseServiceDataLength ||
          groupWiseServiceDataLength < 1) && (
          <tr>
            <td colSpan={3} style={{ opacity: '0' }}>
              .
            </td>
          </tr>
        )}
      </Fragment>
    );
  });

  return _dataRow;
};

// tab names
const COMMON_TAB_NAME = 'tab-common';
const SUPPLIER_TAB_NAME = 'tab-supplier';
const FLIGHT_TAB_NAME = 'tab-flight';
const OTHER_TAB_NAME = 'tab-other';
const B2B_APP = 'tab-b2b';

const ParticularType = {
  Common: 1,
  Supplier: 2,
  NonSupplier: 3
};

const isDefaultOptions = [
  { name: 'Yes', value: true },
  { name: 'No', value: false }
];

const MockSupplier = [
  { name: 'Samindra', id: 1 },
  { name: 'Nabil', id: 2 }
];

// service id
const FLIGHT_SERVICE_ID = 'ServiceId=1';
const OTHER_SERVICE_ID =
  'ServiceId=2&ServiceId=3&ServiceId=4&ServiceId=5&ServiceId=6&ServiceId=7&ServiceId=8';

const VoucherParticularGLSubGLMapCreate = () => {
  const navigate = useNavigate();
  const { PARTICULAR_W_GL_MAP, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const [selectedSupplierID, setSelectedSupplierID] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [currentTab, setCurrentTab] = useState(COMMON_TAB_NAME);
  const [currentParticularID, setCurrentParticularID] = useState(
    ParticularType.Common
  );
  const [currentServiceId, setCurrentServiceId] = useState(
    `${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`
  );

  const tabList = [
    { id: 3, code: COMMON_TAB_NAME, name: 'Companies Common GL' },
    { id: 4, code: SUPPLIER_TAB_NAME, name: 'Supplier Wise Parent GL' },
    { id: 5, code: FLIGHT_TAB_NAME, name: 'Sub Ledger For Flight Services' },
    { id: 6, code: OTHER_TAB_NAME, name: 'Sub Ledger For Other Services' },
    { id: 7, code: B2B_APP, name: 'Sub Ledger For B2B Applications' }
  ];

  const {
    register,
    reset,
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm();

  // get service data
  const {
    data: serviceData,
    isLoading: ParticularLoading,
    refetch
  } = useGET(
    API.VOUCHER_TYPE_PARTICULAR_LIST +
      `?ParticularType=${currentParticularID}&${currentServiceId}&IsDistinctValue=true`
  );

  const toggleServiceIdTab = (tabId) => {
    reset();
    setSelectedSupplierID(0);
    setCurrentTab(tabId);

    switch (tabId) {
      case COMMON_TAB_NAME:
        setCurrentServiceId(`${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`);
        setCurrentParticularID(ParticularType.Common);
        break;
      case SUPPLIER_TAB_NAME:
        setCurrentServiceId(`${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`);
        setCurrentParticularID(ParticularType.Supplier);
        break;
      case FLIGHT_TAB_NAME:
        setCurrentServiceId(FLIGHT_SERVICE_ID);
        setCurrentParticularID(ParticularType.Supplier);
        break;
      case OTHER_TAB_NAME:
        setCurrentServiceId(OTHER_SERVICE_ID);
        setCurrentParticularID(ParticularType.NonSupplier);
        break;
      case B2B_APP:
        setCurrentServiceId(FLIGHT_SERVICE_ID);
        setCurrentParticularID(ParticularType.NonSupplier);
        break;
      default:
        return;
    }
  };

  const filterAndTransformData = (inputData) => {
    const filteredData = [];

    inputData.forEach((obj) => {
      // Check if voucherParticularId is not empty and other keys are defined
      if (
        obj.voucherParticularId !== '' &&
        Object.values(obj).every(
          (value, index) =>
            index === 0 || (value !== undefined && value !== null)
        )
      ) {
        const parsedVoucherParticularId = parseInt(obj.voucherParticularId);

        // Check if all values except voucherParticularId are not 0
        const allValuesNotZero = Object.values(obj)
          .slice(1)
          .some((value) => value !== 0);

        // If all values except voucherParticularId are not 0, create a new object
        if (allValuesNotZero) {
          const filteredObj = {
            voucherParticularId: parsedVoucherParticularId,
            chartOfAccountId: obj.chartOfAccountId || 0,
            supplierId: selectedSupplierID || 0,
            chartOfParentAccountId: obj.chartOfParentAccountId || 0,
            isDefault: obj.isDefault === 'false' ? false : true
          };

          // Add the filtered object to the filteredData array
          filteredData.push(filteredObj);
        }
      }
    });

    // Return the filtered array
    return filteredData;
  };

  function resetFormHandler() {
    setSelectedSupplierID(0);
    reset();
  }

  const onSuccess = (message) => {
    notifySuccess(message);
    resetFormHandler();
    navigate(-1);
  };

  //Create Mapping
  const addEndPint = API.ADD_VOUCHER_PARTICULAR_GL_MAP_API;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

  function onSubmit(data) {
    const dataArray = Object.values(data).flat();
    let toSubmit = filterAndTransformData(dataArray);

    if (toSubmit.length === 0) {
      notifyWarning('Can not submit empty data!');
      return;
    } else mutate(toSubmit);
  }

  function getItemFromParentGlTable(data) {
    data?.accountNo && setValue(curParentGLCodeName, data?.accountNo);
  }

  function handleCloseModal() {
    setShowModal(false);
  }

  // styles
  const tableContainerStyle = {
    // height: '100%',
    // maxHeight: '600px',
    // overflow: 'auto'
  };

  const tableStyle = {
    // borderCollapse: 'separate',
    // borderSpacing: '0 5px',
  };

  const tHeadStyle = {
    position: 'sticky',
    top: 40,
    zIndex: 10,
    isolation: 'isolate',
    background: '#9568ff',
    color: 'white',
    borderRadius: '12px'
  };

  const tBodyStyle = {
    height: '100%',
    maxHeight: '450px',
    overflow: 'auto'
  };

  const tabContainerStyle = {
    position: 'sticky',
    display: 'flex',
    top: 0,
    zIndex: 10,
    isolation: 'isolate',
    overflow: 'hidden',
    background: 'white',
    transform: 'translate(2px, 3px)'
  };

  const tabStyle = (tabId) => {
    return {
      padding: '10px 15px',
      backgroundColor: tabId === currentTab ? '#c7ebfc' : '#fff',
      color: '#495057',
      fontWeight: 600,
      fontSize: '15px',
      border: tabId === currentTab ? '1px solid #dee2e6' : '1px solid #fff',
      borderRadius: '12px 12px 0px 0px',
      transition: 'all .3s ease-in-out',
      cursor: 'pointer'
    };
  };

  const filterServiceData = (data) => {
    const filtered = data?.filter((item) =>
      item.voucherTypeCode.startsWith('B2B')
    );
    // console.log(filtered);
    return filtered;
  };

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={PARTICULAR_W_GL_MAP}
        isBack
        subMenus={['Create']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Particular Wise GL Map'}
              disabledFilter
              disabledAdd
              enableExport={false}
            />
            <div className="row">
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div
                      style={tableContainerStyle}
                      className="position-relative">
                      <div style={tabContainerStyle}>
                        {tabList?.map((tab) => (
                          <div
                            key={tab.id}
                            onClick={() => toggleServiceIdTab(tab.code)}
                            style={tabStyle(tab.code)}>
                            {tab.name}
                          </div>
                        ))}
                      </div>

                      <table
                        className="table-hover table-responsive table-striped border-2 w-100"
                        style={tableStyle}>
                        <thead style={tHeadStyle}>
                          <tr>
                            <th className="table-primary p-2 text-white">
                              Particular Name
                            </th>
                            {currentTab === SUPPLIER_TAB_NAME ? (
                              <>
                                <th className="table-primary p-2 text-white">
                                  GL Code
                                </th>
                                <th className="table-primary p-2 text-white">
                                  GL Name
                                </th>
                              </>
                            ) : (
                              <>
                                <th className="table-primary p-2 text-white">
                                  Sub Ledger Code
                                </th>
                                <th className="table-primary p-2 text-white">
                                  Sub Ledger Name
                                </th>
                              </>
                            )}
                            <th className="table-primary p-2 text-white">
                              Is Default
                            </th>
                          </tr>
                        </thead>

                        <tbody style={tBodyStyle} valign="middle">
                          <ServiceTable
                            serviceData={
                              currentTab === B2B_APP
                                ? filterServiceData(serviceData?.data?.data)
                                : serviceData?.data?.data
                            }
                            register={register}
                            errors={errors}
                            control={control}
                            setValue={setValue}
                            setShowModal={setShowModal}
                            setCurParentGLCodeName={setCurParentGLCodeName}
                            isParticularLoading={ParticularLoading}
                            isParentGl={currentTab === SUPPLIER_TAB_NAME}
                            currentTab={currentTab}
                            setSupplier={setSelectedSupplierID}
                          />
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <Button
                        type="submit"
                        variant="primary"
                        className="mt-2"
                        disabled={isLoading}>
                        {FORM_TEXTS.SUBMIT}
                      </Button>
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        onClick={resetFormHandler}
                        disabled={isLoading}>
                        {FORM_TEXTS.CLEAR}
                      </button>
                    </div>
                  </form>

                  {/* modal */}
                  <SearchModal
                    show={showModal}
                    onClose={handleCloseModal}
                    size={'lg'}
                    criteria={currentTab === SUPPLIER_TAB_NAME ? 'p' : 'c'}
                    getItemFromParentGlTable={getItemFromParentGlTable}
                    status={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VoucherParticularGLSubGLMapCreate;

