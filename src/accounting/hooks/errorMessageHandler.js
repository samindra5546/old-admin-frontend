import Swal from 'sweetalert2';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';


const errorMessageHandler = (err) => {
  let dataMsg = err?.response?.data?.message ?? '';
  const dataMsgArr = err?.response?.data?.data ?? [];

  if (dataMsg || dataMsgArr?.length > 0) {
    dataMsg =
      dataMsg + dataMsgArr?.reduce((acc, curr) => acc + curr + ' ', '');
  } else if (err?.message) {
    dataMsg = err?.message;
  } else {
    dataMsg = 'Something went wrong';
  }
  dataMsg.length < 200
    ? Swal.fire({
        icon: 'error',
        text: dataMsg
      })
    : notifyError(dataMsg);
};
export default errorMessageHandler;