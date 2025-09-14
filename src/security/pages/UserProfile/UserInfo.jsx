import { useUserContext } from '../../../context/UserProvider';

const UserInfo = () => {
  const { userData } = useUserContext();

  return (
    <div>
      <div className="card">
        <div className="card-body">
          <div className="form-validation">
            <form className="form-valide">
              <div className="row">
                <div className="col-xl-12">
                  <div className="form-group row">
                    <label
                      className="col-lg-2  col-form-label mt-1"
                      htmlFor="val-userName">
                      Name
                    </label>
                    <div className="col-lg-10">
                      <p className="form-control border-0 m-0 fw-bold">
                        {userData?.userName}
                      </p>
                    </div>
                  </div>

                  <div className="form-group row">
                    <label
                      className="col-lg-2 col-form-label mt-2"
                      htmlFor="val-email">
                      Email
                    </label>
                    <div className="col-lg-10">
                      <p className="form-control border-0 m-0 fw-bold">
                        {userData?.email} ahsan dsjbfs ckbs fshbrjsfbj,brjs j
                      </p>
                    </div>
                  </div>

                  <div className="form-group row d-flex">
                    <label
                      className="col-lg-2 col-form-label mt-2"
                      htmlFor="val-email">
                      Role Name
                    </label>
                    <div className="col-lg-10">
                      <p className="form-control border-0 m-0 fw-bold">
                        {userData?.roleName}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserInfo;
