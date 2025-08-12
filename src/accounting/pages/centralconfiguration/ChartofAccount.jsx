import Tree, { TreeNode } from 'rc-tree';
import React, { Fragment, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const dataSource = [
  {
    key: '1',
    description: 'Parent 1',
    children: [
      {
        key: '1-1',
        description: 'Child 1-1',
        account: 'Account 1-1',
        createdOn: '2023-08-09',
        currency: 'USD',
        status: 'Active',
        children: [
          {
            key: '1-1-1',
            description: 'Child 1-1-1',
            account: 'Account 1-1-1',
            currency: 'USD',
            status: 'Active'
          },
          {
            key: '1-1-2',
            description: 'Child 1-1-1',
            account: 'Account 1-1-1',
            currency: 'USD',
            status: 'Active'
          }
        ]
      },
      {
        key: '1-2',
        description: 'Child 1-2',
        account: 'Account 1-2',
        createdOn: '2023-08-08',
        currency: 'EUR',
        status: 'Inactive'
      }
    ]
  },
  {
    key: '2',
    description: 'Parent 2',
    children: [
      {
        key: '2-1',
        description: 'Child 2-1',
        account: 'Account 2-1',
        createdOn: '2023-08-07',
        currency: 'GBP',
        status: 'Active'
      }
    ]
  }
];

const expandedKeys = dataSource.map((record) => record.key);

const renderTreeNodes = (data) => {
  return data.map((item) => (
    <TreeNode title={item.description} key={item.key}>
      {item.children && renderTreeNodes(item.children)}
    </TreeNode>
  ));
};

const { CONFIG_TITLE_TXT, CHARTOA_TXT } = BREADCRUMB_TEXT.config;

const ChartofAccount = () => {
  const [selectedRowData, setSelectedRowData] = useState(null);
  const handleEditClick = (rowData) => {
    setSelectedRowData(rowData);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={CHARTOA_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CHARTOA_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader title={'Chart of Accounts'} />
          </div>
        </div>

        <div>
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Description</th>
                <th>Account</th>
                <th>Created On</th>
                <th>Currency</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {dataSource.map((parentRecord) => (
                <React.Fragment key={parentRecord.key}>
                  <tr>
                    <td colSpan="6">
                      <Tree
                        defaultExpandAll
                        expandedKeys={expandedKeys}
                        showLine>
                        {renderTreeNodes(parentRecord.children)}
                      </Tree>
                    </td>
                  </tr>
                  {parentRecord.children.map((childRecord) => (
                    <tr key={childRecord.key}>
                      <td>{childRecord.description}</td>
                      <td>{childRecord.account}</td>
                      <td>{childRecord.createdOn}</td>
                      <td>{childRecord.currency}</td>
                      <td>{childRecord.status}</td>
                      <td>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleEditClick(childRecord)}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {selectedRowData && (
            <div className="mt-4">
              <h2>Edit Row Data</h2>
              <pre>{JSON.stringify(selectedRowData, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default ChartofAccount;
