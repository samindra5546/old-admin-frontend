const TicketPreviewBase64PDF = ({ reportFileBase64 = '' }) => {
  if (!reportFileBase64) {
    return <div className="ticket-invoice-empty" />;
  }

  return (
    <div>
      <iframe
        src={`data:application/pdf;base64,${reportFileBase64}`}
        style={{ width: '100%', height: '100vh', border: 'none' }}
      />
    </div>
  );
};

export default TicketPreviewBase64PDF;
