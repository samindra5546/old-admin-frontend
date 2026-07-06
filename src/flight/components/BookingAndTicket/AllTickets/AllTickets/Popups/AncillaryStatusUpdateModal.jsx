import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import ReactSelectInputController from '../../../../../../common/components/FormComponents/ReactSelectInputController';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';
import useFlightCreate from '../../../../../hooks/useFlightCreate';
import { notifyError } from '../../../../SharedLayouts/Toaster';

const AncillaryStatusUpdateModal = ({
  open = false,
  handleClose = () => {},
  ancillaryData = [],
  refetchAllData
}) => {
  const [resetTrigger, setResetTrigger] = useState(1);

  const { data: { data: addOnStatuses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAddOnStatuses'
  ]);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {}
  });

  // Reset form when modal opens / reset button clicked
  useEffect(() => {
    if (!open) return;

    const defaults = {};
    ancillaryData.forEach((passenger) => {
      passenger?.ancillaries?.forEach((ancillary) => {
        const fieldName = `status_${ancillary.id}`;
        defaults[fieldName] = ancillary.status;
      });
    });

    reset(defaults);
  }, [open, ancillaryData, resetTrigger, reset]);

  const { mutate: createMutate } = useFlightCreate({
    endpoint: '/api/AllTicket/AddUpdateAncillaryLoungeStatus',
    onSuccess: () => {
      refetchAllData();
      handleClose();
      reset();
    }
  });

  const onSubmit = (formData) => {
    const payload = [];

    ancillaryData.forEach((passenger) => {
      passenger?.ancillaries?.forEach((ancillary) => {
        const fieldName = `status_${ancillary.id}`;
        const newStatus = formData[fieldName];

        // Only include if status actually changed (optional)
        if (newStatus !== undefined && newStatus !== ancillary.status) {
          payload.push({
            bookingAncillaryProductId: ancillary.id,
            status: Number(newStatus)
          });
        }
      });
    });

    if (payload.length === 0) {
      notifyError('No changes detected.');
      return;
    }

    console.log('Submitting →', payload);
    createMutate(payload);
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      size="xl"
      centered
      backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>Add Ons Status Update</Modal.Title>
      </Modal.Header>

      <Modal.Body className="mx-2 p-4 passenger-info-edit">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="table-responsive">
            <table className="table table-borderless table-information">
              <tbody>
                <tr className="title">
                  <th style={{ width: '180px' }}>Name</th>
                  <th style={{ width: '120px' }}>Ticket Number</th>
                  <th style={{ width: '160px' }}>Type</th>
                  <th style={{ width: '80px' }}>Itinerary</th>
                  <th style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                    Description
                  </th>
                  <th style={{ width: '70px' }}>Price</th>
                  <th style={{ width: '100px' }}>Status</th>
                  <th style={{ width: '140px' }}>New Status</th>
                </tr>

                {ancillaryData?.length > 0 ? (
                  ancillaryData.map((passenger, pIdx) => {
                    const editableAncillaries =
                      passenger?.ancillaries?.filter(
                        (ancillary) =>
                          ancillary?.isEditable === true &&
                          ancillary?.ancillaryServiceCoverageTypeId === 17 &&
                          (ancillary?.status === 2 || ancillary?.status === 3)
                      ) || [];

                    if (editableAncillaries.length === 0) {
                      return null;
                    }

                    return (
                      <Fragment key={pIdx}>
                        <tr>
                          <td
                            rowSpan={editableAncillaries.length + 1}
                            style={{ verticalAlign: 'top' }}>
                            {passenger?.bookingPassengerName || ''}
                          </td>

                          <td
                            rowSpan={editableAncillaries.length + 1}
                            style={{ verticalAlign: 'top' }}>
                            {passenger?.bookingPassengerTicket || ''}
                          </td>
                        </tr>

                        {editableAncillaries.map((ancillary) => {
                          const fieldName = `status_${ancillary.id}`;

                          return (
                            <tr key={ancillary.id}>
                              <td className="align-top">
                                {convertToTitleCase(
                                  ancillary?.ancillaryServiceCoverageTypeName
                                ) || 'N/A'}
                              </td>
                              <td className="align-top">
                                {convertToTitleCase(
                                  ancillary?.applicableSegment
                                ) || 'N/A'}
                              </td>
                              <td
                                className="align-top"
                                style={{
                                  wordBreak: 'break-word',
                                  whiteSpace: 'normal'
                                }}>
                                {ancillary?.shortDescription || 'N/A'}
                              </td>
                              <td className="align-top">
                                {ancillary?.amount || 'Free'}
                              </td>
                              <td className="align-top">
                                {ancillary?.statusName || 'N/A'}
                              </td>
                              <td className="align-top">
                                <div>
                                  <ReactSelectInputController
                                    name={fieldName}
                                    control={control}
                                    options={addOnStatuses}
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center text-danger">
                      No passenger add-ons found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <button type="submit" className="btn btn-sm btn-primary">
                Apply
              </button>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => setResetTrigger((c) => c + 1)}>
                Reset
              </button>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={handleClose}>
                Cancel
              </button>
            </div>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default AncillaryStatusUpdateModal;
