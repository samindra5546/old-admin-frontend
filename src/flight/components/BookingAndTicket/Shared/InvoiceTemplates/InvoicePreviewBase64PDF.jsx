const InvoicePreviewBase64PDF = ({ invoiceData = {} }) => {
  return (
    <div>
      <iframe
        src={`data:application/pdf;base64,${invoiceData?.reportFileBase64}`}
        title="PDF Viewer"
        style={{ width: '100%', height: '100vh', border: 'none' }}
      />
    </div>
  );
};

export default InvoicePreviewBase64PDF;
