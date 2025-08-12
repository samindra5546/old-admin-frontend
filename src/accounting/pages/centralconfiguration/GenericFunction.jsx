import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonTable from '../../components/common/CommonTable';
import CommonModal from '../../components/common/CommonModal';
import { MdClose, MdContentCopy } from 'react-icons/md';
import { FaEye } from 'react-icons/fa';
import { Highlight, themes } from 'prism-react-renderer';
import copyToClipboard from '../../../flight/helpers/copyToClipboard';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { API } from '../../api/endpoints';
import styles from '../../pages/chequeManagement/common.module.css';
import useAccessPermission from '../../hooks/useAccessPermission';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import useIsSearching from '../../hooks/useIsSearching';
import CommonTooltip from '../../components/common/CommonTooltip';

function GenericFunction() {
  const { hasViewPermission } = useAccessPermission();

  const [selectedTheme, setSelectedTheme] = useState('dracula');
  const [selectedFunction, setSelectedFunction] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { GEN_FUNC_MENU, CONFIG_TITLE_TXT, GEN_MENU_FUNC_LIST } =
    BREADCRUMB_TEXT.config;

  //   const isSearching = useIsSearching(searchValues);

  const {
    data: functionList,
    refetch,
    isLoading: isFunctionLoading
  } = useGET(`${API.GET_FUNC}`, searchValues);

  const headings = [
    { label: 'Schema', className: '', key: 'schemaName' },
    { label: 'Function', className: '', key: 'functionName' }
    // { label: 'Definition', className: '', key: 'functionDefinition' }
    // {
    //   label: 'Status',
    //   key: 'status',
    //   render: (val) => <BooleanStatusFieldRender value={val} />
    // }
  ];

  const handleView = (data) => {
    setSelectedFunction(data);
  };

  const handleCopy = (data) => {
    copyToClipboard(data?.functionDefinition);
  };

  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View'
      // componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdContentCopy color="white" size={16} />,
      handler: handleCopy,
      bgColor: 'btn-primary',
      tooltip: 'Copy'
      // componentCode: AccountingComponentCode.View
    }
  ];

  const searchFields = [
    {
      label: 'Schema',
      name: 'schemaName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Function',
      name: 'functionName',
      type: 'text',
      placeholder: 'Enter Name'
    }
  ];

  const allThemes = [
    { name: 'Dracula', value: 'dracula' },
    { name: 'Duotone Dark', value: 'duotoneDark' },
    { name: 'Duotone Light', value: 'duotoneLight' },
    { name: 'GitHub', value: 'github' },
    { name: 'Gruvbox Material Dark', value: 'gruvboxMaterialDark' },
    { name: 'Gruvbox Material Light', value: 'gruvboxMaterialLight' },
    { name: 'Jettwave Dark', value: 'jettwaveDark' },
    { name: 'Jettwave Light', value: 'jettwaveLight' },
    { name: 'Night Owl', value: 'nightOwl' },
    { name: 'Night Owl Light', value: 'nightOwlLight' },
    { name: 'Oceanic Next', value: 'oceanicNext' },
    { name: 'Okaidia', value: 'okaidia' },
    { name: 'One Dark', value: 'oneDark' },
    { name: 'One Light', value: 'oneLight' },
    { name: 'Palenight', value: 'palenight' },
    { name: 'Shades of Purple', value: 'shadesOfPurple' },
    { name: 'Synthwave 84', value: 'synthwave84' },
    { name: 'Ultramin', value: 'ultramin' },
    { name: 'VS Dark', value: 'vsDark' },
    { name: 'VS Light', value: 'vsLight' }
  ];

  return (
    <>
      <PageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={GEN_FUNC_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={GEN_MENU_FUNC_LIST}
              refetch={refetch}
              disabledAdd={true}
              //   handleAdd={handleAdd}
              //   disabledFilter={true}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
            />

            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={functionList}
                isLoading={isFunctionLoading}
                actionIcons={actionIcons}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
              />
            </div>

            <CommonModal
              show={Object?.keys(selectedFunction)?.length > 0}
              size={'xl'}>
              <div className="form-validation">
                <div className="d-flex justify-content-between">
                  <h3 className="mb-3">{`${selectedFunction?.schemaName}.${selectedFunction?.functionName}`}</h3>
                  <div className="d-flex justify-content-end align-items-center gap-3 mb-3">
                    <div>
                      <CommonTooltip text="Theme">
                        <select
                          value={selectedTheme}
                          style={{ lineHeight: '100%' }}
                          className="form-select px-3 p-1"
                          name="theme"
                          onChange={(e) => {
                            setSelectedTheme(e.target.value);
                          }}>
                          {allThemes.map((item, index) => (
                            <option value={item.value} key={index}>
                              {item.name}
                            </option>
                          ))}
                        </select>{' '}
                      </CommonTooltip>
                    </div>

                    <div
                      className={styles.hoverEffectPointer}
                      onClick={() => handleCopy(selectedFunction)}>
                      <CommonTooltip text="Copy">
                        <MdContentCopy size={20} />
                      </CommonTooltip>
                    </div>

                    <div
                      onClick={() => setSelectedFunction({})}
                      className={styles.hoverEffectPointer}>
                      <CommonTooltip text="Close">
                        <MdClose size={20} />
                      </CommonTooltip>
                    </div>
                  </div>
                </div>

                <Highlight
                  theme={themes[selectedTheme]}
                  code={selectedFunction?.functionDefinition || ''}
                  language="sql">
                  {({
                    className,
                    style,
                    tokens,
                    getLineProps,
                    getTokenProps
                  }) => (
                    <pre
                      className="rounded px-3"
                      style={{
                        ...style,
                        fontSize: '0.875rem',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        overflowX: 'auto',
                        paddingTop: '1rem',
                        paddingBottom: '1rem'
                      }}>
                      {tokens.map((line, i) => (
                        <div
                          key={i}
                          className="d-flex"
                          {...getLineProps({ line })}
                          style={{ alignItems: 'flex-start' }}>
                          {/* Line number with fixed width and alignment */}
                          <span
                            className="pe-3 text-secondary"
                            style={{
                              minWidth: '2rem',
                              textAlign: 'right',
                              display: 'inline-block',
                              userSelect: 'none'
                            }}>
                            {i + 1}
                          </span>

                          {/* Code line wrapped inside a block for proper indentation */}
                          <span style={{ flex: 1 }}>
                            {line.map((token, key) => (
                              <span key={key} {...getTokenProps({ token })} />
                            ))}
                          </span>
                        </div>
                      ))}
                    </pre>
                  )}
                </Highlight>
              </div>
            </CommonModal>
          </div>
        </div>
      </div>
    </>
  );
}

export default GenericFunction;

