import React, { Fragment, useState } from 'react';
import styles from './PreviewFiles.module.css';
import CommonModal from '../common/CommonModal';

export default function PreviewFiles({
  files,
  setDeletedIds,
  deletedIds,
  hideDeleteBtn = false
}) {
  const [openModal, setOpenModal] = useState(false);
  const [modalFileSrc, setModalFileSrc] = useState('');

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
                {file?.filePath?.endsWith('.pdf') ? (
                  <div
                    className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid fs-1 d-flex align-items-center justify-content-center text-danger`}
                    // src={`${file?.baseUrl}/${file?.filePath}`}
                    // alt={file?.createdDate}
                    // type="application/pdf"
                    onClick={() =>
                      openModalHandler(`${file?.baseUrl}/${file?.filePath}`)
                    }>
                    {' '}
                    .pdf
                  </div>
                ) : file?.filePath?.endsWith(
                    '.png' || '.gif' || '.jpeg' || '.jpg' || '.svg'
                  ) ? (
                  <img
                    className={`${styles['file-preview-style']} img-fluid`}
                    src={`${file?.baseUrl}/${file?.filePath}`}
                    alt={file?.createdDate}
                    onClick={() =>
                      openModalHandler(`${file?.baseUrl}/${file?.filePath}`)
                    }></img>
                ) : (
                  <Fragment>
                    <a
                      className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center`}
                      href={`${file?.baseUrl}/${file?.filePath}`}>
                      There is no preview available. <br />
                      Click To Download.
                    </a>
                    {file?.fileName && (
                      <span
                        title={file?.fileName}
                        style={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '100px',
                          position: 'relative',
                          cursor: 'pointer',
                          backgroundColor: 'transparent',
                          transition: 'background-color 0.2s ease-in-out'
                        }}>
                        {file?.fileName?.length > 22
                          ? `${file?.fileName?.slice(0, 22)}...`
                          : file?.fileName}
                      </span>
                    )}
                  </Fragment>
                )}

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

