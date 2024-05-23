import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Accordion } from 'react-bootstrap';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import MenuActionListTable from '../../components/MenuAction/MenuActionListTable';

const MenuActionPage = () => {
  const [moduleId, setModuleId] = useState('');
  const [subModuleId, setSubModuleId] = useState('');
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);

  const { data: { data: modules = [] } = {} } = useQuery([
    `/api/Module/DropdownForModules`
  ]);

  const { data: { data: services = [] } = {} } = useQuery(
    [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],
    {
      enabled: !!moduleId
    }
  );

  const { data: { data: menuList = [] } = {}, isLoading: menuListLoading } =
    useQuery([`/api/MenuAction/GetMenuList/${subModuleId}`], {
      enabled: !!subModuleId,
      onSuccess: () => {
        setActiveAccordionTabs([]);
      }
    });

  return (
    <div className="menu-action-container">
      <PageTitle activeMenu="Menu" motherMenu="Role Management" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Menu List Filter</h4>
        </div>
        <div className="card-body px-4">
          <div className="row">
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-moduleId">
                  Module Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="val-moduleId"
                    name="val-moduleId"
                    onChange={(e) => {
                      setModuleId(e.target.value);
                      setSubModuleId('');
                    }}
                    value={moduleId}>
                    <option value={''} hidden>
                      Please select module
                    </option>
                    {modules?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-subModuleId">
                  Submodule Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className=" form-select"
                    id="val-subModuleId"
                    name="val-subModuleId"
                    onChange={(e) => setSubModuleId(e.target.value)}
                    value={subModuleId}
                    disabled={!moduleId}>
                    <option value={''} hidden>
                      Please select service
                    </option>
                    {services?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!!subModuleId && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Menu Actions</h4>
          </div>
          <div className="card-body px-4">
            {menuListLoading ? (
              <CustomLoading fullscreen />
            ) : (
              <Accordion
                activeKey={activeAccordionTabs}
                onSelect={setActiveAccordionTabs}
                alwaysOpen>
                {menuList && menuList.length > 0 ? (
                  menuList.map((menu) => (
                    <Accordion.Item eventKey={menu.id} key={menu.id}>
                      <Accordion.Header>
                        <p className="m-0">{menu.name}</p>
                      </Accordion.Header>
                      <Accordion.Body>
                        {activeAccordionTabs.includes(menu.id) && (
                          <MenuActionListTable menu={menu} />
                        )}
                      </Accordion.Body>
                    </Accordion.Item>
                  ))
                ) : (
                  <div className="alert alert-warning" role="alert">
                    <p className="m-0 fs-5">No menu available.</p>
                  </div>
                )}
              </Accordion>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuActionPage;
