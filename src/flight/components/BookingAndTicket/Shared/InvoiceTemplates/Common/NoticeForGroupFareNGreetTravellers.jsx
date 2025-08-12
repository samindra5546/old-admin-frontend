export default function NoticeForGroupFareNGreetTravellers({noticeData = []}) {
  return (
    <div className="mt-5">
      <div className="break-avoid mt-4">
        <h4 className="text-accent font-w600">
          Important Notice For Travellers
        </h4>
      </div>

      {noticeData?.map(({ id, title, contents }) => (
        <article key={id} className="break-avoid mb-2">
          <p className="font-w600 lh-base">{title}:</p>
          <div className="d-flex flex-column gap-1">{contents?.map((item, index) => <p key={index + 1}>{item}</p>)}</div>
          
        </article>
      ))}

      <article className="break-avoid text-danger">
        <p>
          <span className="font-w600 lh-base">Important:</span> For more
          detailed terms and conditions, which include important information
          about your booking, rights, and responsibilities, please refer to the
          full terms and conditions on Firsttrip website.
        </p>
      </article>
    </div>
  );


}