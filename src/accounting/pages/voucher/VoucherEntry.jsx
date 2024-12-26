import { Fragment, useEffect, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CreateVoucherEntry from '../../components/voucher/voucherEntry/CreateVoucherEntry';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { voucher_list_route__path } from '../../utilities/pathName';
import CreateVoucherEntryModified from '../../components/voucher/voucherEntry/CreateVoucherEntryModified';

const { VOUCHER_TITLE_TXT, VOUCHER_ENTRY_TXT } = BREADCRUMB_TEXT.voucher;

function VoucherEntry() {
  const [editData, setEditData] = useState({});
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});

  const params = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const key = location?.state?.name;
  const voucherId = params?.id;

  function gotoVoucherList() {
    navigate(voucher_list_route__path);
  }

  function showListActionHandler() {
    gotoVoucherList();
  }

  const handleCloseForm = () => {
    setEditData(null);
  };

  const fetchEditData = async (apiEndpoint) => {
    try {
      const response = await accountingAxiosInstance.get(apiEndpoint);

      if (key === 'postedTab') {
        setVoucherDetails(
          response?.data?.data?.transactionDetails?.map((item) => ({
            ...item,
            drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
            crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
          }))
        );
        setVoucherInfo({
          transNo: response?.data?.data?.transNo,
          transDate: response?.data?.data?.transDate,
          clearingDate: response?.data?.data?.clearingDate,
          prePostingTransactionId: response?.data?.data?.id
        });
      } else {
        setEditData(response?.data?.data);
      }
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  useEffect(() => {
    if (key === 'postedTab') {
      const apiEndpoint = `${API.GetPostedTransactionById}/${voucherId}`;
      fetchEditData(apiEndpoint);
    } else if (voucherId) {
      const apiEndpoint = `${API.GetPrePostingTransactionById}/${voucherId}`;
      fetchEditData(apiEndpoint);
    }
  }, []);

  return (
    <Fragment>
      <PageTitle
        activeMenu={VOUCHER_ENTRY_TXT}
        motherMenu={VOUCHER_TITLE_TXT}
        pageContent={VOUCHER_ENTRY_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher Entry'}
              disabledFilter={true}
              disabledAdd={true}
              showList={true}
              showListAction={showListActionHandler}
            />

            {/* <CreateVoucherEntry
                voucherId={voucherId}
                closebtn={handleCloseForm}
                editItem={editData}
                gotoVoucherList={gotoVoucherList}
                navigate={navigate}
              /> */}
            <CreateVoucherEntryModified
              voucherId={voucherId}
              closebtn={handleCloseForm}
              editItem={editData}
              gotoVoucherList={gotoVoucherList}
              navigate={navigate}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default VoucherEntry;

