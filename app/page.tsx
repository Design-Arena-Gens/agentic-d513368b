'use client';

import { useState } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [action, setAction] = useState('fetch');
  const [interactions, setInteractions] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult('');

    try {
      const response = await fetch('/api/proxy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          action,
          interactions: interactions ? JSON.parse(interactions) : undefined
        }),
      });

      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error: any) {
      setResult(JSON.stringify({ error: error.message }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '2rem',
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          marginBottom: '0.5rem',
          fontWeight: 'bold'
        }}>
          🌐 Web APIfy
        </h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          Transform any website into a fully functional API
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Website URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Action Type
            </label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
            >
              <option value="fetch">Fetch Content</option>
              <option value="interact">Interact with Elements</option>
              <option value="screenshot">Take Screenshot</option>
              <option value="extract">Extract Structured Data</option>
            </select>
          </div>

          {action === 'interact' && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                Interactions (JSON Array)
              </label>
              <textarea
                value={interactions}
                onChange={(e) => setInteractions(e.target.value)}
                placeholder='[{"type":"click","selector":"button"},{"type":"type","selector":"input","value":"hello"}]'
                rows={6}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  fontFamily: 'monospace'
                }}
              />
              <small style={{ color: '#666', display: 'block', marginTop: '0.5rem' }}>
                Example: click, type, select, hover, scroll, wait
              </small>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Processing...' : 'APIfy Website'}
          </button>
        </form>

        {result && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', fontWeight: '600' }}>API Response:</h3>
            <pre style={{
              background: '#f5f5f5',
              padding: '1rem',
              borderRadius: '8px',
              overflow: 'auto',
              maxHeight: '500px',
              fontSize: '0.85rem'
            }}>
              {result}
            </pre>
          </div>
        )}

        <div style={{ marginTop: '3rem', padding: '1.5rem', background: '#f9f9f9', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: '600' }}>API Documentation</h3>
          <div style={{ fontSize: '0.9rem', color: '#555' }}>
            <p style={{ marginBottom: '1rem' }}>
              <strong>Endpoint:</strong> POST /api/proxy
            </p>
            <p style={{ marginBottom: '0.5rem' }}><strong>Request Body:</strong></p>
            <pre style={{ background: '#fff', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
{`{
  "url": "https://example.com",
  "action": "interact",
  "interactions": [
    {
      "type": "type",
      "selector": "input[name='search']",
      "value": "hello world"
    },
    {
      "type": "click",
      "selector": "button[type='submit']"
    },
    {
      "type": "wait",
      "duration": 2000
    }
  ]
}`}
            </pre>
            <p style={{ marginTop: '1rem', marginBottom: '0.5rem' }}><strong>Supported Actions:</strong></p>
            <ul style={{ marginLeft: '1.5rem' }}>
              <li><code>fetch</code> - Get HTML content and metadata</li>
              <li><code>interact</code> - Click, type, and interact with elements</li>
              <li><code>screenshot</code> - Capture page screenshot</li>
              <li><code>extract</code> - Extract structured data</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
