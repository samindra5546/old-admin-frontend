import { notifyError } from '../components/SharedLayouts/Toaster';

export const handleOnErrorValidationMessage = (error) => {
  const {
    data: {
      data = [],
      message = "We're unable to process your request because we didn't receive a response from backend service. Please contact the help desk."
    } = {}
  } = error?.response || {};

  if (Array.isArray(data) && data.length > 0) {
    data.forEach(notifyError);
  } else {
    notifyError(message);
  }
};
