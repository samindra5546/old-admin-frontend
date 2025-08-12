import CustomModal from '../../../../shared/components/CustomModal';
import * as yup from 'yup';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { CustomInput } from '../../../../shared/hook-form-components';
import { usePostMutation } from '../../../../shared/api/Mutations';
import { HOTEL_VOID_API_ENDPOINTS } from '../../../constants/constants';

export const HotelVoidInitiateModal = ({ showModal, onClose, id, refetch }) => {
  const { mutateAsync } = usePostMutation(
    HOTEL_VOID_API_ENDPOINTS.voidInitiate
  );

  const { control, handleSubmit, reset } = useHookForm({
    schema: HotelInitiateVoidFormSchema,
    defaultValues: hotelInitiateVoidFormDefaultValues
  });

  const onSubmit = async (data) => {
    if (!data) return;

    const payload = {
      bookingId: String(id),
      cancellationRequestReason: data?.remarks
    };

    await mutateAsync(payload);

    if (refetch) {
      refetch();
    }

    reset();
    onClose();
  };

  return (
    <CustomModal title="Initiate Void" showModal={showModal} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CustomInput
          label="Remarks"
          control={control}
          name="remarks"
          isMultiline
          isRequired
        />

        <div className="mt-3 mb-5">
          <div className="row">
            <div className="form-group p-0">
              <div className="col-lg-12 p-0 text-end">
                <button type="submit" className="btn btn-primary me-3">
                  Save
                </button>
                <button
                  type="button"
                  className="btn btn-danger me-3"
                  onClick={reset}>
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </CustomModal>
  );
};

const HotelInitiateVoidFormSchema = yup.object({
  remarks: yup
    .string()
    .max(500, 'Remarks must not exceed 500 characters')
    .required('Remarks is required')
});

const hotelInitiateVoidFormDefaultValues = {
  remarks: ''
};

