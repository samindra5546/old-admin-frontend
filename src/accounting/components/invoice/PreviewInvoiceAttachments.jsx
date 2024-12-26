import React, { Fragment, useState } from 'react';
import CommonModal from '../common/CommonModal';
import styles from './PreviewFiles.module.css';

export default function PreviewInvoiceAttachments({
  files,
  setDeletedIds,
  deletedIds,
  hideDeleteBtn = false
}) {
  const [openModal, setOpenModal] = useState(false);
  const [modalFileSrc, setModalFileSrc] = useState('');

  const validImageFileType = ['.png', '.gif', '.jpeg', '.jpg', '.svg'];

  const openModalHandler = (fileUrl) => {
    setOpenModal(true);
    setModalFileSrc(fileUrl);
  };

  const closeModalHandler = () => {
    setOpenModal(false);
    setModalFileSrc('');
  };

  const _files = files?.filter((file) => {
    if (deletedIds?.includes(file?.id)) {
      return null;
    } else {
      return file;
    }
  });

  return (
    files?.length > 0 && (
      <div
        className="d-flex mt-3 gap-3 overflow-auto"
        style={{ flexWrap: 'wrap' }}>
        {_files?.length > 0
          ? _files?.map((file) => (
              <div
                key={file?.id}
                id="preview-img-container"
                className="pdf-loading position-relative">
                {
                  <FilePreview
                    isValidFileType={validImageFileType?.some((ext) =>
                      file?.filePath?.endsWith(ext)
                    )}
                    openModalHandler={openModalHandler}
                    filePath={file?.filePath}
                    baseUrl={file?.baseUrl}
                    createdDate={file?.createdDate}
                    name={file?.fileName}
                  />
                }

                <button
                  type="button"
                  className={`${styles['delete-btn']} position-absolute bg-white ${hideDeleteBtn ? 'd-none' : ''}`}
                  onClick={() => setDeletedIds(file?.id)}>
                  <i
                    type={'button'}
                    className="material-icons material-icons--ad">
                    close
                  </i>
                </button>
              </div>
            ))
          : null}

        {openModal && (
          <CommonModal onClose={closeModalHandler} show={openModal} size={'xl'}>
            <div className={styles['modal-view']}>
              <button
                type="button"
                className={styles['close-btn']}
                onClick={closeModalHandler}>
                X
              </button>

              {modalFileSrc?.endsWith('.pdf') ? (
                <embed
                  className={styles[`modal-pdf`]}
                  src={modalFileSrc}
                  type="application/pdf"
                />
              ) : (
                <img
                  className={styles[`modal-img`]}
                  src={modalFileSrc}
                  alt={'img'}
                />
              )}
            </div>
          </CommonModal>
        )}
      </div>
    )
  );
}

function FilePreview({
  isValidFileType,
  baseUrl,
  filePath,
  createdDate,
  openModalHandler,
  name = ''
}) {
  if (isValidFileType) {
    return (
      <button
        type="button"
        className={`${styles['file-preview-style']} img-fluid p-1`}
        onClick={() => openModalHandler(`${baseUrl}/${filePath}`)}>
        <img
          className="w-100 rounded h-100 img-fluid"
          src={`${baseUrl}/${filePath}`}
          alt={createdDate}
        />
      </button>
    );
  }

  return (
    <Fragment>
      <a
        className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center`}
        href={`${baseUrl}/${filePath}`}
        target="_blank"
        rel="noreferrer">
        There is no preview available. <br />
        Click To Download.
      </a>
      {name && (
        <span
          title={name}
          style={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100px', // Set a fixed width for truncation
            position: 'relative',
            cursor: 'pointer',
            backgroundColor: 'transparent',
            transition: 'background-color 0.2s ease-in-out'
          }}>
          {name?.length > 22 ? `${name?.slice(0, 22)}...` : name}
        </span>
      )}
    </Fragment>
  );
}

