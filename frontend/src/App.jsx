import React, { useState, useEffect, useCallback } from 'react';
import TextInput from './components/TextInput';
import ImageDisplay from './components/ImageDisplay';
import HistoryList from './components/HistoryList';
import { generateImage, fetchHistory, deleteGeneration } from './api/imageApi';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadHistory = useCallback(async (p = 1) => {
    setHistoryLoading(true);
    try {
      const data = await fetchHistory(p);
      setHistory(data.generations);
      setPagination(data.pagination);
    } catch {
      // history load failure is non-critical; silently ignore
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(page);
  }, [loadHistory, page]);

  const handleGenerate = async (prompt) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await generateImage(prompt);
      setResult(data);
      // Refresh history to show the new item
      setPage(1);
      loadHistory(1);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteGeneration(id);
      loadHistory(page);
      // Clear result panel if the deleted item is the current result
      if (result && result.id === id) setResult(null);
    } catch {
      alert('Failed to delete. Please try again.');
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    loadHistory(newPage);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          <span className="title-icon">🎨</span> Text → Image
        </h1>
        <p className="app-subtitle">
          Type a description and watch it come to life using AI
        </p>
      </header>

      <main className="app-main">
        <section className="generate-section">
          <TextInput onGenerate={handleGenerate} loading={loading} />
          <ImageDisplay result={result} error={error} />
        </section>

        <section className="history-section-wrapper">
          <HistoryList
            history={history}
            pagination={pagination}
            onDelete={handleDelete}
            onPageChange={handlePageChange}
            loading={historyLoading}
          />
        </section>
      </main>

      <footer className="app-footer">
        <p>Powered by Stable Diffusion · MERN Stack</p>
      </footer>
    </div>
  );
}
