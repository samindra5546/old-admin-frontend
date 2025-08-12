import { yupResolver } from '@hookform/resolvers/yup';
import FileSaver from 'file-saver';
import React from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import flightAPI from '../../../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import useDownloadExcelCSVFileForFlight from '../../../hooks/useDownloadExcelCSVFileForFlight';
import { notifyError, notifySuccess } from '../../SharedLayouts/Toaster';

const CouponPhoneUploadModal = ({ show, handleClose, refetch }) => {
  const { id } = useParams();
  const { downloadExcelCSVFile } = useDownloadExcelCSVFileForFlight();

  const schema = yup.object().shape({
    file: yup
      .mixed()
      .required('Please upload a file')
      .test(
        'fileType',
        'Only XLSX and XLS are allowed',
        (value) =>
          value?.[0] &&
          [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel'
          ].includes(value[0].type)
      )
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    if (!data.file.length) return;

    try {
      const response = await toast.promise(
        flightAPI.post(
          `/api/CouponPhone/BulkCouponPhoneInfo?CouponId=${id}`,
          { couponId: id, file: data.file[0] },
          {
            headers: { 'Content-Type': 'multipart/form-data' },
            responseType: 'blob'
          }
        ),
        { pending: 'Submitting...' }
      );

      const contentDisposition = response.headers.get('content-disposition');
      const fileName = contentDisposition
        ? decodeURIComponent(
            contentDisposition.split("filename*=UTF-8''")[1] ||
              contentDisposition.split('filename="')[1]?.split('"')[0]
          )
        : '';

      const contentType = response.headers.get('Content-Type');
      const responseMessage = response.headers.get('Response-Message');

      if (
        contentType === 'application/octet-stream' ||
        contentType ===
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ) {
        FileSaver.saveAs(
          new Blob([response.data], { type: contentType }),
          fileName ?? 'BankBinInfo'
        );
        refetch();
        notifySuccess(responseMessage ?? 'File downloaded successfully!');
        handleClose();
      } else {
        notifyError('Download failed!');
      }
      reset();
    } catch (error) {
      handleOnErrorValidationMessage(error);
    }
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Mobile Numbers Upload</Modal.Title>
      </Modal.Header>
      <Modal.Body className="py-3">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group row col-xl-12">
            <div className="col-xl-12 form-group mb-3 row">
              <div className="col-lg-3">
                <label htmlFor="file">File</label>
                <span className="text-danger">*</span>
              </div>
              <div className="col-lg-5">
                <input
                  name="file"
                  type="file"
                  id="file"
                  className="form-control"
                  {...register('file')}
                />
                {errors.file && (
                  <span className="text-danger">{errors.file.message}</span>
                )}
              </div>
              <div className="col-lg-3">
                <button
                  className="btn btn-info w-100"
                  onClick={() =>
                    downloadExcelCSVFile({
                      apiEndpoint: '/api/CouponPhone/DownloadFormat',
                      fileName: 'CouponPhoneFormat',
                      requestType: 'GET',
                      fileType: ''
                    })
                  }
                  type="button">
                  Format Download
                </button>
              </div>
            </div>
          </div>
          <div className="ms-5">
            <SimpleFormActions onFormReset={reset} isSingleColumn />
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default CouponPhoneUploadModal;
