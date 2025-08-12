import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import { isEmptyObject } from '../../utils/commonFunc';
import formatDate from '../../utils/formatDate';
import CommonInputFields from '../common/CommonInputFields';
import { BREADCRUMB_TEXT } from './../../utils/breadcrumbText';
import { FORM_TEXTS } from './../../utils/formText';
import DayOpenCloseSchema from './validation/DayOpenSchema';
import { parseToIntOrNull } from '../../utils/other-text';
// import { dateFormatter } from '../../utilities/acc_dateFormatter';

const CreateDayOpenClose = ({ refetch }) => {
  const [id, setId] = useState();

  const { data: getOpenData, refetch: refetchDayOpenClose } = useGET(
    API.GetDayOpenClose + (id ? `branchId=${id}` : '')
  ); // Only add branchId if id is not null

  const initDate = '0001-01-01T00:00:00';

  const fnSetDefaultOpenDate = (openDate) => {
    if (openDate) {
      if (openDate.toString() !== initDate) {
        return formatDate(openDate);
      } else {
        return formatDate(new Date());
      }
    } else {
      return null;
    }
  };

  const fnSetDefaultCloseDate = (closeDate) => {
    if (closeDate) {
      if (closeDate.toString() !== initDate) {
        return formatDate(closeDate);
      } else {
        return null;
      }
    } else {
      return null;
    }
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(DayOpenCloseSchema),
    defaultValues: {
      branchId: '',
      closeDate:
        fnSetDefaultCloseDate(getOpenData?.data?.dateToBeClosed ?? '') || '',
      openDate:
        fnSetDefaultOpenDate(getOpenData?.data?.dateToBeOpen ?? '') || ''
    }
  });

  const getSelectedValue = (obj) => {
    if (!isEmptyObject(obj)) {
      setId(obj?.id || '');
      setValue('branchId', obj?.id || '', { shouldDirty: true });
    } else {
      setValue('branchId', '', { shouldDirty: true });
      setId(null);
    }
  };

  useEffect(() => {
    if (id) {
      setValue(
        'closeDate',
        fnSetDefaultCloseDate(getOpenData?.data?.dateToClose ?? '') || '',
        { shouldDirty: true }
      );
      setValue(
        'openDate',
        fnSetDefaultCloseDate(getOpenData?.data?.dateToBeOpen ?? '') || '',
        { shouldDirty: true }
      );
    } else {
      setValue('closeDate', '', { shouldDirty: true });
      setValue('openDate', '', { shouldDirty: true });
    }
  }, [id, getOpenData]);

  const onSuccess = (message) => {
    notifySuccess(message);

    refetch();
    refetchDayOpenClose();
    reset();
  };

  const apiEndpoint = API.PostDayOpenClose;
  const { mutate: submitDayOpenClose } = usePost(apiEndpoint, onSuccess);

  const _handleSubmit = (data) => {
    const payload = {
      dateToBeClosed: formatDate(data?.closeDate) || null,
      branchId: parseToIntOrNull(data?.branchId)
    };

    submitDayOpenClose(payload);
  };

  // custom label for branch input
  const fnCustomLabel = (label) => {
    const fLabel = `${label.name} - ${label.code}`;
    return fLabel;
  };

  return (
    <Fragment>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              <Col>
                <fieldset
                  className="border  rounded"
                  style={{ marginBottom: '2%', paddingLeft: '1%' }}>
                  <legend className="float-none w-auto fs-4 fw-bold">
                    {BREADCRUMB_TEXT.process.DAY_OC_TXT}
                  </legend>

                  <div className="row pt-3">
                    <div className="col-xl-4">
                      <CommonInputFields
                        label="Branch "
                        errors={errors}
                        type="dropdown"
                        placeholder="Select Branch Name"
                        required={true}
                        name="branchId"
                        fnCustomLabel={fnCustomLabel}
                        control={control}
                        asyncOptionsUrl={
                          API.Branchdropdownyear + '?isActive=true'
                        }
                        dataLabel="name"
                        dataValue="id"
                        getSelectedValue={getSelectedValue}
                        // {...field}
                      />
                    </div>

                    <div className="col-xl-4">
                      <CommonInputFields
                        label="Day To Close"
                        errors={errors}
                        type="datePicker"
                        placeholder="Close Date"
                        name="closeDate"
                        control={control}
                        readOnly={true}
                        // {...field}
                      />
                    </div>

                    <div className="col-xl-4">
                      <CommonInputFields
                        label="Day To Open "
                        errors={errors}
                        type="datePicker"
                        placeholder="Open Date"
                        name={'openDate'}
                        control={control}
                        readOnly={true}
                        // {...field}
                      />
                    </div>
                  </div>
                </fieldset>
              </Col>
            </Row>
            <div className="d-flex align-items-center  pt-1 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={() => {
                  reset();
                  setId(null);
                }}
                disabled={!isDirty}>
                {FORM_TEXTS.CLEAR}
              </button>

              <Button
                type="submit"
                variant="primary"
                className="mt-2"
                disabled={!isDirty}>
                {FORM_TEXTS.CONFIRM}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Fragment>
  );
};

export default CreateDayOpenClose;

