import React from 'react';
import { Modal } from 'react-bootstrap';

const CommonModal = ({ show, children, size, onClose, style, className, fullscreen = false }) => {
  return (
    <Modal
      className={className}
      show={show}
      onHide={onClose}
      size={size ? size : 'md'}
      aria-labelledby="contained-modal-title-vcenter"
      centered
      keyboard={false}
      backdrop="static"
      style={style}
      fullscreen={fullscreen}>
      <Modal.Body>{children}</Modal.Body>
    </Modal>
  );
};

export default CommonModal;
