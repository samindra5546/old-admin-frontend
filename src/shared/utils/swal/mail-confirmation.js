import Swal from 'sweetalert2';

const mailConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to revert this!",
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Send the mail',
    
  });
};

export default mailConfirmation;
