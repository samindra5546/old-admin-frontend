import { HashLoader } from 'react-spinners';

const CustomLoading = ({ fullscreen = false }) => {
  return (
    <div
      id="custom-loader"
      className={`d-flex justify-content-center align-items-center ${
        fullscreen ? 'vh-100' : 'p-5'
      }`}>
      <HashLoader color="#000" size={40} loading={true} />
    </div>
  );
};

export default CustomLoading;
