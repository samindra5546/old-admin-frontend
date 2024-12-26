import React, { Fragment, useEffect, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';

import { useForm } from 'react-hook-form';
import { Button, Table } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';
import ParticularFormTable from '../../components/ota-integration/table/ParticularFormTable';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { useNavigate } from 'react-router-dom';

// other content
const tableHeadings = [
  { id: 0, className: 'text-white w-20', label: 'Particular Name' },
  { id: 1, className: 'text-white w-20', label: 'Parent GL Name' },
  { id: 2, className: 'text-white w-20', label: 'Parent GL Code' },
  { id: 3, className: 'text-white w-20', label: 'Parent GL Type' },
  { id: 4, className: 'text-white w-20', label: 'GL Name' },
  { id: 5, className: 'text-white', label: 'Default' }
];

const { PARTICULAR_WISE_GL_CREATE_AND_MAP, INTEGRATION_TITLE_TXT } =
  BREADCRUMB_TEXT.otaIntegration;

function ParticularWiseGLCreateAndMap() {
  const [supplierId, setSupplierId] = useState(null);
  const navigate = useNavigate();

  // data
  const {
    data: particularData,
    isLoading: ParticularLoading,
    refetch
  } = useGET(API.GET_CPA_PARTICULAR_API);

  // form data
  const {
    register,
    reset,
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors }
  } = useForm();

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
  };

  const { mutate, isLoading } = usePost(
    API?.ADD_PARTICULAR_GL_CREATE_AND_MAP_API,
    onSuccess
  );

  const handleAddBtn = () => {
    navigate(`create`);
  };

  function onSubmit(data) {
    const formData = { ...data };
    delete formData?.supplierID;

    const userInput = Object.values(formData)
      ?.filter((item) => item?.isSending)
      ?.map((_data) => {
        const inputData = {
          supplierId: data?.['supplierID'],
          voucherParticularId: parseInt(_data?.['voucherParticularId']),
          chartOfAccountId: parseInt(_data?.['chartOfAccountId']) || null,
          chartOfParentAccountId: parseInt(_data?.['chartOfParentAccountId']),
          accName: _data?.['AccName'] ?? '',
          isDefault: _data?.['isDefault'] ?? true
        };

        return inputData;
      });

    mutate(userInput);
    refetch();
  }

  useEffect(() => {
    particularData?.data?.map((_, index) => {
      setValue(`${index}.isDefault`, true);
    });
  }, [particularData]);

  return (
    <Fragment>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={PARTICULAR_WISE_GL_CREATE_AND_MAP}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Particular Wise GL Create & Map'}
              disabledFilter
              handleAdd={handleAddBtn}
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
                    <Table
                      responsive
                      className="primary-table-bordered table-bordered ">
                      <thead className="thead-primary">
                        <tr>
                          {tableHeadings.map((th) => (
                            <th key={th.id} className={th.className}>
                              {th.label}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        <ParticularFormTable
                          data={particularData?.data}
                          register={register}
                          errors={errors}
                          control={control}
                          setValue={setValue}
                          isParticularLoading={ParticularLoading}
                          setSupplierId={setSupplierId}
                          supplierId={supplierId}
                          getValues={getValues}
                        />
                      </tbody>
                    </Table>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        // onClick={() => reset()}
                        disabled={isLoading}>
                        {FORM_TEXTS.CLEAR}
                      </button>
                      <Button
                        type="submit"
                        variant="primary"
                        className="mt-2"
                        disabled={isLoading}>
                        {FORM_TEXTS.SUBMIT}
                      </Button>
                    </div>
                  </form>

                  {/* modal */}
                  {/* <SearchModal
                    show={showModal}
                    onClose={handleCloseModal}
                    size={'lg'}
                    criteria={'p'}
                    getItemFromParentGlTable={getItemFromParentGlTable}
                    status={true}
                  /> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ParticularWiseGLCreateAndMap;

