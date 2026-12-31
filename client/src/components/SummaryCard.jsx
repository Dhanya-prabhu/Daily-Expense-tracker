/**
 * Reusable metric summary card used on Dashboard and Analytics pages.
 */
const SummaryCard = ({ label, value, helper, icon: Icon, tone = 'indigo', id }) => {
  return (
    <article className="summary-card" id={id}>
      <div className="summary-card-top">
        <span className="summary-label">{label}</span>
        {Icon && (
          <div className={`summary-icon-badge tone-${tone}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className="summary-value tabular-nums">{value}</div>
      {helper && <span className="summary-helper">{helper}</span>}
    </article>
  );
};

export default SummaryCard;
