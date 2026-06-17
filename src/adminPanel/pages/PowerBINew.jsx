const PowerBINew = () => {
  return (
    <div id="overview-page">
      <div className="overview-section-card">
        <h3>Power BI</h3>
        <hr />
        <div className="h-100">
          <iframe
            style={{
              width: '100%',
              height: '100vh'
            }}
            src="https://app.powerbi.com/view?r=eyJrIjoiNmRmN2MwNDgtZDMzNC00ZDJlLWE3Y2UtNTFkNDZjMzYzZWZhIiwidCI6ImMyYzI0MDMwLWZmYjMtNDM0Mi1hYjRkLTUyMDRmNGM2NmI2YiIsImMiOjEwfQ%3D%3D"
          />
        </div>
      </div>
    </div>
  );
};

export default PowerBINew;
