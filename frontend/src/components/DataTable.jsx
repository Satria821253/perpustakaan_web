export default function DataTable({ headers, data, renderRow }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          {headers.map((header, i) => (
            <th key={i}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((item, i) => (
          <tr key={i} className={i < data.length - 1 ? 'bordered' : ''}>
            {renderRow(item, i)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
