import CommonTooltip from './CommonTooltip';

export function BooleanStatusFieldRender({value}) {
  if (value === null || value === undefined) {
    return ""
  }

  if (value) {
    return (
      <CommonTooltip text="Active" placement="top">
        🟢 <span className="ps-1">Active</span>
      </CommonTooltip>
    );
  }

  return (
    <CommonTooltip text="Inactive" placement="top">
      🔴 <span className="ps-1">Inactive</span>
    </CommonTooltip>
  );
}
