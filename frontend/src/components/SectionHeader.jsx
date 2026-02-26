export default function SectionHeader({ title, action }) {
  return (
    <div className="section-header">
      {title}
      <div className="section-divider" />
      {action}
    </div>
  );
}
