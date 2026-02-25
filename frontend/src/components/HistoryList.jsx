import React from 'react';

export default function HistoryList({ history, pagination, onDelete, onPageChange, loading }) {
  if (!history.length && !loading) {
    return (
      <div className="history-empty">
        <p>No generations yet. Create your first image above!</p>
      </div>
    );
  }

  return (
    <div className="history-section">
      <h2 className="history-title">History</h2>

      <div className="history-grid">
        {history.map((item) => (
          <div key={item._id} className="history-card">
            <img
              src={item.imageData}
              alt={item.prompt}
              className="history-img"
              loading="lazy"
            />
            <div className="history-card-body">
              <p className="history-prompt" title={item.prompt}>
                {item.prompt.length > 80 ? item.prompt.slice(0, 80) + '…' : item.prompt}
              </p>
              <div className="history-card-footer">
                <span className="history-date">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <button
                  className="delete-btn"
                  onClick={() => onDelete(item._id)}
                  aria-label={`Delete "${item.prompt}"`}
                >
                  🗑
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="pagination">
          <button
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="page-btn"
          >
            ← Prev
          </button>
          <span className="page-info">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            disabled={pagination.page >= pagination.pages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="page-btn"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
