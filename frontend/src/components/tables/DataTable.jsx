import React from 'react';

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
          <React.Fragment key={i}>
            {renderRow(item, i)}
          </React.Fragment>
        ))}
      </tbody>
    </table>
  );
}
