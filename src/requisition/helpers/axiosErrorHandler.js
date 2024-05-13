import { notifyError } from "../../flight/components/SharedLayouts/Toaster";

const DEFAULT_ERROR_MSG = "Something went wrong";

export default function axiosErrorHandler(error) {
  if(error?.response?.data?.message){
    return notifyError(error?.response?.data?.message);
  }
  else if (error?.message) {
    return notifyError(error?.message ?? DEFAULT_ERROR_MSG);
  } else if (error?.response) {
    return notifyError(error?.response?.data?.message ?? DEFAULT_ERROR_MSG);
  } else {
    return notifyError(error?.response?.statusText ?? DEFAULT_ERROR_MSG);
  }
}