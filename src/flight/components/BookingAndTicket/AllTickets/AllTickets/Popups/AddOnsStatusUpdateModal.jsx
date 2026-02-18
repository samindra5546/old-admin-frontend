import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import ReactSelectInputController from '../../../../../../common/components/FormComponents/ReactSelectInputController';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

// ────────────────────────────────────────────────
const AddOnsStatusUpdateModal = ({
  open = false,
  handleClose = () => {},
  addonsData = [], // ← your array of passengers with addons
  onSubmitSuccess // optional callback after submit
}) => {
  const [resetTrigger, setResetTrigger] = useState(1);

  const { data: { data: addOnStatuses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAddOnStatuses'
  ]);

  const { control, handleSubmit, setValue, reset } = useForm({
    defaultValues: {}
  });

  // Reset form when modal opens / reset button clicked
  useEffect(() => {
    if (!open) return;

    const defaults = {};
    addonsData.forEach((passenger) => {
      passenger.addons?.forEach((addon) => {
        const fieldName = `status_${addon.id}`;
        defaults[fieldName] = addon.status; // current / initial value
      });
    });

    reset(defaults);
  }, [open, addonsData, resetTrigger, reset]);

  const onSubmit = (formData) => {
    const payload = [];

    addonsData.forEach((passenger) => {
      passenger.addons?.forEach((addon) => {
        const fieldName = `status_${addon.id}`;
        const newStatus = formData[fieldName];

        // Only include if status actually changed (optional)
        if (newStatus !== undefined && newStatus !== addon.status) {
          payload.push({
            bookingAddOnId: addon.id,
            status: Number(newStatus) // make sure it's number
          });
        }
      });
    });

    if (payload.length === 0) {
      alert('No changes detected.');
      return;
    }

    console.log('Submitting →', payload);

    // TODO: send to API
    // await api.patch('/booking/addons/status', payload);
    // onSubmitSuccess?.();

    handleClose();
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
              <thead>
                <tr className="title">
                  <th style={{ width: '180px' }}>Name</th>
                  <th style={{ width: '160px' }}>Ticket Number</th>
                  <th style={{ width: '160px' }}>Type</th>
                  <th style={{ width: '160px' }}>Itinerary</th>
                  <th>Description</th>
                  <th style={{ width: '90px' }}>Price</th>
                  <th style={{ width: '100px' }}>Current</th>
                  <th style={{ width: '220px' }}>New Status</th>
                </tr>
              </thead>
              <tbody>
                {addonsData?.length > 0 ? (
                  addonsData.map((passenger, pIdx) => (
                    <Fragment key={pIdx}>
                      <tr className="table-active">
                        <td style={{ verticalAlign: 'top' }}>
                          {passenger.bookingPassengerName || '—'}
                        </td>
                        <td style={{ verticalAlign: 'top' }}>
                          {passenger.bookingPassengerTicket || '—'}
                        </td>
                        <td colSpan={6} />
                      </tr>

                      {passenger.addons?.length > 0 ? (
                        passenger.addons.map((addon) => {
                          const fieldName = `status_${addon.id}`;

                          return (
                            <tr key={addon.id}>
                              <td />
                              <td />
                              <td className="align-top">
                                {convertToTitleCase(addon.addOnTypeName) || '—'}
                              </td>
                              <td className="align-top">
                                {addon.applicableSegment || '—'}
                              </td>
                              <td
                                className="align-top"
                                style={{ wordBreak: 'break-word' }}>
                                {addon.shortDescription ||
                                  addon.fullDescription ||
                                  '—'}
                              </td>
                              <td className="align-top">
                                {addon.amount ?? '—'}
                              </td>
                              <td className="align-top">
                                {addon.statusName || '—'}
                              </td>
                              <td className="align-top">
                                <div style={{ minWidth: 180 }}>
                                  <ReactSelectInputController
                                    name={fieldName}
                                    control={control}
                                    options={addOnStatuses}
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={8}
                            className="text-center text-muted py-3">
                            No add-ons for this passenger
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center text-danger py-4">
                      No add-ons found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleClose}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setResetTrigger((c) => c + 1)}>
                Reset
              </button>
              <button type="submit" className="btn btn-primary">
                Apply
              </button>
            </div>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default AddOnsStatusUpdateModal;
