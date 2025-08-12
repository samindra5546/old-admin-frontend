import React, { useState, useRef, useEffect, useMemo } from 'react';
import { cloneDeep } from 'lodash';
import CommonTooltip from '../../../components/common/CommonTooltip';
import {
  ServicesColumn,
  OperationsColumn,
  VoucherTypesColumn,
  VoucherTypeAndParticularMapsColumns,
  ChartOfAccountAndParticularMapsColumns
} from './IntegratedDataConfig';
import Tree from 'react-d3-tree';
import styles from './IntegratedDataView2.module.css';
import { BsFiletypePdf } from 'react-icons/bs';
import html2pdf from 'html2pdf.js';
import { toast } from 'react-toastify';
import { getFormattedFileName } from '../../../utils/commonFunc';

const transformData = (inputData) => {
  const tree =
    inputData?.map((service) => ({
      name: service?.name,
      info: { type: 'Service', level: 1, id: service?.id, name: service?.name },
      children:
        service.operations?.map((op) => ({
          name: `${op?.operationName} (${op?.operationCode})`,
          info: {
            type: 'Operation',
            level: 2,
            id: op?.id,
            operationName: op?.operationName,
            operationCode: op?.operationCode,
            serviceId: op?.serviceId
          },
          children:
            op?.voucherTypes?.map((vt) => ({
              name: vt?.voucherName,
              info: {
                type: 'Voucher Types',
                level: 3,
                id: vt?.id,
                voucherName: vt?.voucherName,
                code: vt?.code,
                voucherCategory: vt?.voucherCategory,
                operationId: vt?.operationId
              },
              children:
                vt?.voucherTypeAndParticularMaps?.map((vpm) => ({
                  name: vpm?.voucherParticular?.name,
                  info: {
                    type: 'Voucher Types - Particular Map',
                    level: 4,
                    id: vpm?.id,
                    voucherTypeId: vpm?.voucherTypeId,
                    voucherParticularId: vpm?.voucherParticularId,

                    postingKey: vpm?.postingKey,
                    glIndicator: vpm?.glIndicator,
                    voucherParticular: vpm?.voucherParticular,

                    isReceivedFromPayload: vpm?.isReceivedFromPayload
                      ? 'Yes'
                      : 'No',
                    isUsingDefault: vpm?.isUsingDefault ? 'Yes' : 'No',
                    defaultValue: vpm?.defaultValue,
                    defaultAccount: vpm?.defaultAccount
                  },
                  children:
                    vpm?.defaultEntity &&
                    Object?.entries(vpm?.defaultEntity)?.length > 0
                      ? [
                          {
                            name: 'Last',
                            info: {
                              ...vpm?.defaultEntity,
                              level: 5,
                              type: 'Default (Component)'
                            },
                            children: []
                          }
                        ]
                      : []

                  // vpm?.voucherParticular?.chartOfAccountAndParticularMaps?.map(
                  //   (map) => ({
                  //     name:
                  //       map?.chartofAccount?.accName +
                  //       ` (${map?.chartofAccount?.accountNo})`,
                  //     info: {
                  //       type: 'Default (Component)',
                  //       level: 5,
                  //       id: map?.id,
                  //       isDefault: map?.isDefault ? 'Yes' : 'No',
                  //       voucherParticularId: map?.voucherParticularId,
                  //       chartofAccount: map?.chartofAccount,
                  //       chartOfParentAccount: map?.chartOfParentAccount
                  //     },
                  //     children: []
                  //   })
                  // ) || []
                })) || []
            })) || []
        })) || []
    })) || [];

  return [{ name: 'Root', info: { type: 'Root', level: '0' }, children: tree }];
};

const IntegratedDataView2 = ({ data, refetch }) => {
  const treeContainer = useRef(null);

  const [ready, setReady] = useState(false);
  const [dimensions, setDimensions] = useState({
    width: initialWidth,
    height: initialHeight
  });
  const [selectedHeight, setSelectedHeight] = useState(initialCanvasHeight);
  const [selectedDirection, setSelectedDirection] = useState('vertical');
  const [selectedPathDecoration, setSelectedPathDecoration] =
    useState('diagonal');
  // const [isZoomable, setIsZoomable] = useState(true);
  // const [isDraggable, setIsDraggable] = useState(true);
  const [isPreview, setIsPreview] = useState(false);
  const [isLegacyTransitions, setIsLegacyTransitions] = useState(true);
  const [isExpandAll, setIsExpandAll] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (dimensions.width > 0) {
      setReady(true);
      // setTimeout(() => setReady(true), 1000);
    }
  }, [dimensions]);

  useEffect(() => {
    const updateDimensions = () => {
      if (treeContainer.current) {
        const { offsetWidth, offsetHeight } = treeContainer.current;
        setDimensions({ width: offsetWidth, height: offsetHeight });
      }
    };

    // TEMP: Delay to ensure it's after paint (production timing issue)
    const timeout = setTimeout(updateDimensions, 0);

    return () => clearTimeout(timeout);
  }, []);

  // const treeData = transformData(data);

  const transformedData = useMemo(
    () => transformData(data, isExpandAll),
    [data, isExpandAll]
  );

  const [treeData, setTreeData] = useState(transformedData);

  useEffect(() => {
    setTreeData(transformedData);
  }, [transformedData]);

  // console.log('Tree data after transform:', treeData);

  const dataRenderer = (nodeDatum) => {
    if (nodeDatum?.info?.level === 1 && Array.isArray(ServicesColumn)) {
      return ServicesColumn.map((item, index) => (
        <tspan key={index} x="0" dy="1.2em">
          {item?.name}: {nodeDatum?.info?.[item?.accessor] || '—'}
        </tspan>
      ));
    }

    if (nodeDatum?.info?.level === 2 && Array.isArray(OperationsColumn)) {
      return OperationsColumn.map((item, index) => (
        <tspan key={index} x="0" dy="1.2em">
          {item?.name}: {nodeDatum?.info?.[item?.accessor] || '—'}
        </tspan>
      ));
    }

    if (nodeDatum?.info?.level === 3 && Array.isArray(VoucherTypesColumn)) {
      return VoucherTypesColumn.map((item, index) => (
        <tspan key={index} x="0" dy="1.2em">
          {item?.name}:{' '}
          {item?.objectKey
            ? (nodeDatum?.info?.[item?.objectKey]?.[item?.accessor] ?? '—')
            : (nodeDatum?.info?.[item?.accessor] ?? '—')}
        </tspan>
      ));
    }

    if (
      nodeDatum?.info?.level === 4 &&
      Array.isArray(VoucherTypeAndParticularMapsColumns)
    ) {
      return VoucherTypeAndParticularMapsColumns.map((item, index) => (
        <tspan key={index} x="0" dy="1.2em">
          {item?.name}:{' '}
          {item?.objectKey
            ? (nodeDatum?.info?.[item?.objectKey]?.[item?.accessor] ?? '—')
            : (nodeDatum?.info?.[item?.accessor] ?? '—')}
        </tspan>
      ));
    }

    // if (
    //   nodeDatum?.info?.level === 5 &&
    //   Array.isArray(ChartOfAccountAndParticularMapsColumns)
    // ) {
    //   return ChartOfAccountAndParticularMapsColumns.map((item, index) => (
    //     <tspan key={index} x="0" dy="1.2em">
    //       {item?.name}:{' '}
    //       {item?.objectKey
    //         ? (nodeDatum?.info?.[item?.objectKey]?.[item?.accessor] ?? '—')
    //         : (nodeDatum?.info?.[item?.accessor] ?? '—')}
    //     </tspan>
    //   ));
    // }

    if (nodeDatum?.info?.level === 5 && nodeDatum?.info) {
      return Object?.entries(nodeDatum.info)?.map(([key, value], index) => (
        <tspan key={index} x="0" dy="1.2em">
          <tspan key={index} x="0" dy="1.2em">
            {key}:{' '}
            {typeof value === 'boolean'
              ? value
                ? 'Yes'
                : 'No'
              : typeof value === 'object' && value !== null
                ? JSON.stringify(value) // or handle this more gracefully if you want
                : (value ?? '—')}
          </tspan>
        </tspan>
      ));
    }

    return null;
  };

  const renderNode = ({ nodeDatum, toggleNode }) => (
    <g
      cursor="pointer"
      fill="#777"
      stroke="none"
      // stroke="#000"
      // stroke-width="none"
      // transform="translate(200, -200)"
      onClick={toggleNode}>
      <circle r="10" fill="var(--primary)"></circle>
      <g>
        <text
          fill="#000"
          stroke="none"
          fontWeight="bolder"
          textAnchor="middle"
          y="40">
          {`Lv: ${nodeDatum?.info?.level} - ${nodeDatum?.info?.type}`}
        </text>
        <text
          x="0"
          y="40"
          fill="#777"
          stroke="none"
          textAnchor="right"
          // font-weight="bolder"
          fontSize="smaller">
          {dataRenderer(nodeDatum)}
          {/* <tspan x="0" dy="1.2em">
            Type: {nodeDatum.info.type}
          </tspan>
          <tspan x="0" dy="1.2em">
            Account No: {nodeDatum.info.accNo}
          </tspan> */}
          {/* <tspan x="0" dy="1.2em">
            weeklyHours: 80
          </tspan> */}
        </text>
      </g>
    </g>
  );

  const handleNodeClick = (nodeDatum, toggleNode) => {
    // toggleNode();

    const toggleNodeCollapse = (node) => {
      if (
        node.info?.id === nodeDatum.info?.id &&
        node.info?.level === nodeDatum.info?.level
      ) {
        node.__rd3t = { ...node.__rd3t, collapsed: !node.__rd3t?.collapsed };
      }
      if (node.children) {
        node.children.forEach(toggleNodeCollapse);
      }
    };

    setTreeData((prevData) => {
      // const newData = JSON.parse(JSON.stringify(prevData)); // deep clone

      const newData = cloneDeep(prevData);
      toggleNodeCollapse(newData[0]);
      return newData;
    });
  };

  const handleDownload = async () => {
    toast.loading('Exporting...', {
      toastId: 'export-toast',
      autoClose: false,
      closeButton: false
    });
    setIsExporting(true);
    await exportPdfAndSaveAsync(
      treeContainer,
      `${getFormattedFileName('All-in-One Map')}`
    );
    setIsExporting(false);
    toast.dismiss('export-toast');
  };

  return (
    <>
      {/* ------------------ Tool Bar ------------------ */}
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
        <div className="d-flex gap-3 flex-wrap">
          {/* <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={isZoomable}
              onChange={() => setIsZoomable((prev) => !prev)}
              id="zoom"
            />
            <label className="form-check-label" htmlFor="zoom">
              Zoomable
            </label>
          </div>

          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={isDraggable}
              onChange={() => setIsDraggable((prev) => !prev)}
              id="isDrag"
            />
            <label className="form-check-label" htmlFor="isDrag">
              Draggable
            </label>
          </div> */}

          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={isLegacyTransitions}
              onChange={() => setIsLegacyTransitions((prev) => !prev)}
              id="isTransition"
            />
            <label className="form-check-label" htmlFor="isTransition">
              Animation
            </label>
          </div>

          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={isPreview}
              onChange={() => setIsPreview((prev) => !prev)}
              id="isPreview"
            />
            <label className="form-check-label" htmlFor="isPreview">
              Printable Area Preview
            </label>
          </div>

          {/* <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              checked={isExpandAll}
              onChange={() => setIsExpandAll((prev) => !prev)}
              id="isAllExpanded"
            />
            <label className="form-check-label" htmlFor="isAllExpanded">
              Expand All
            </label>
          </div> */}
        </div>

        <div className="d-flex gap-3 flex-wrap">
          <div style={{ minWidth: '80px' }}>
            <CommonTooltip text="Height">
              <select
                value={selectedHeight}
                className="form-select px-3 p-1"
                onChange={(e) => setSelectedHeight(e.target.value)}>
                {allHeights.map((item, index) => (
                  <option value={item.value} key={index}>
                    {item.name}
                  </option>
                ))}
              </select>
            </CommonTooltip>
          </div>

          <div style={{ minWidth: '120px' }}>
            <CommonTooltip text="Orientation">
              <select
                value={selectedDirection}
                className="form-select px-3 p-1"
                onChange={(e) => setSelectedDirection(e.target.value)}>
                {allDirections.map((item, index) => (
                  <option value={item.value} key={index}>
                    {item.name}
                  </option>
                ))}
              </select>
            </CommonTooltip>
          </div>

          <div style={{ minWidth: '100px' }}>
            <CommonTooltip text="Path">
              <select
                value={selectedPathDecoration}
                className="form-select px-3 p-1"
                onChange={(e) => setSelectedPathDecoration(e.target.value)}>
                {allPathDecorations.map((item, index) => (
                  <option value={item.value} key={index}>
                    {item.name}
                  </option>
                ))}
              </select>
            </CommonTooltip>
          </div>

          <div style={{ minWidth: '70px' }}>
            <CommonTooltip text="Expand">
              <select
                value={isExpandAll}
                className="form-select px-3 p-1"
                onChange={(e) => setIsExpandAll(Number(e.target.value))}>
                {expandableLevels.map((item, index) => (
                  <option value={item.value} key={index}>
                    {item.name}
                  </option>
                ))}
              </select>
            </CommonTooltip>
          </div>

          <CommonTooltip text={'PDF'}>
            <button
              type="button"
              disabled={isExporting}
              onClick={handleDownload}
              className={`btn btn-success shadow sharp`}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>
        </div>
      </div>

      {/* ------------------ Canvas ------------------ */}

      <div
        style={{
          position: 'relative',
          width: '100%',
          border: '1px solid var(--primary)'
        }}>
        <div
          ref={treeContainer}
          style={{
            width: '100%',
            height: selectedHeight,

            borderRadius: '0.75rem',
            position: 'relative', // Important for overlay positioning
            overflow: 'hidden'
          }}>
          {ready && (
            <Tree
              // ref={pdfRef}
              data={treeData}
              renderCustomNodeElement={renderNode}
              onNodeClick={handleNodeClick}
              orientation={selectedDirection}
              pathFunc={selectedPathDecoration}
              // translate={{ x: window.innerWidth / 2, y: 100 }}
              translate={{
                x: dimensions.width / 2,
                y: 100
              }}
              scaleExtent={{ min: 0.1, max: 15 }}
              zoom={0.55}
              initialDepth={isExpandAll}
              // zoomable={isZoomable}
              // draggable={isDraggable}
              enableLegacyTransitions={isLegacyTransitions}
              nodeSize={{ x: 300, y: 240 }}
              separation={{ siblings: 1, nonSiblings: 1 }}
              pathClassFunc={() => styles.customPath}
            />
          )}
        </div>

        {isPreview && <div className={styles.printableOverlay} />}
      </div>
    </>
  );
};

const initialWidth = 500;
const initialHeight = 600;
const initialCanvasHeight = '595.28pt';

const allDirections = [
  { name: 'Horizontal', value: 'horizontal' },
  { name: 'Vertical', value: 'vertical' }
];

const allPathDecorations = [
  { name: 'Diagonal', value: 'diagonal' },
  { name: 'Elbow', value: 'elbow' },
  { name: 'Straight', value: 'straight' },
  { name: 'Step', value: 'step' }
];

const expandableLevels = [
  { name: 'Root', value: 0 },
  { name: 'Lv 1', value: 1 },
  { name: 'Lv 2', value: 2 },
  { name: 'Lv 3', value: 3 },
  { name: 'Lv 4', value: 4 },
  { name: 'Lv 5', value: 5 }
];

const allHeights = [
  { name: 'A4', value: initialCanvasHeight },
  { name: 'Letter', value: '612pt' },
  { name: 'A3', value: '841.89pt' },
  { name: 'XL', value: '900px' },
  { name: 'XXL', value: '1400px' }
];

const PDF_OPTIONS = {
  // margin: [-10, -10],
  image: { type: 'jpeg', quality: 0.7 },
  html2canvas: {
    scale: 4,
    useCORS: true
  },
  jsPDF: {
    unit: 'pt',
    format: [595.28, 841.89], //-> 'a4' //[920, 650],
    orientation: 'landscape' // 'portrait'
  },
  pagebreak: {
    avoid: '.break-avoid'
  }
};

export const exportPdfAndSaveAsync = async (
  printRef = null,
  fileName = 'FastTrip_Document'
) => {
  if (!printRef?.current) return;

  const element = printRef.current;
  try {
    await html2pdf()
      .set({
        ...PDF_OPTIONS,
        filename: fileName
      })
      .from(element)
      .toPdf()
      .save();
  } catch (error) {
    console.log(error);
  }
};

export default IntegratedDataView2;

