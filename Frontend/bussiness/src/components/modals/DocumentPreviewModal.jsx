import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { fetchDocumentBlob } from '../../services/businessService'
import './HelpModal.css'

function DocumentPreviewModal({ document, onClose }) {
  const [state, setState] = useState({ docId: null, objectUrl: '', error: '' })

  useEffect(() => {
    if (!document) return undefined
    let active = true
    let createdUrl = ''
    fetchDocumentBlob(document.id, true)
      .then((blob) => {
        if (!active) return
        createdUrl = URL.createObjectURL(blob)
        setState({ docId: document.id, objectUrl: createdUrl, error: '' })
      })
      .catch(() => {
        if (active) setState({ docId: document.id, objectUrl: '', error: 'Unable to load document preview.' })
      })

    return () => {
      active = false
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [document])

  if (!document) return null

  const loading = state.docId !== document.id
  const objectUrl = loading ? '' : state.objectUrl
  const error = loading ? '' : state.error
  const isPdf = document.contentType === 'application/pdf'

  return (
    <div className="help-modal__backdrop" role="dialog" aria-modal="true" aria-labelledby="doc-preview-title">
      <div className="help-modal__panel" style={{ width: 'min(760px, 100%)' }}>
        <div className="help-modal__header">
          <h2 id="doc-preview-title" style={{ fontSize: 20 }}>
            {document.originalFilename}
          </h2>
          <button type="button" className="help-modal__close" onClick={onClose} aria-label="Close preview">
            <X size={18} />
          </button>
        </div>
        {loading ? <p style={{ color: 'var(--text-soft)' }}>Loading preview...</p> : null}
        {error ? <p className="business-form__error">{error}</p> : null}
        {!loading && !error && objectUrl ? (
          isPdf ? (
            <iframe
              title={document.originalFilename}
              src={objectUrl}
              style={{ width: '100%', height: 460, border: '1px solid var(--line)', borderRadius: 8 }}
            />
          ) : (
            <img
              src={objectUrl}
              alt={document.originalFilename}
              style={{ maxWidth: '100%', maxHeight: 460, borderRadius: 8, display: 'block', margin: '0 auto' }}
            />
          )
        ) : null}
        <div className="help-modal__footer" style={{ gap: 12 }}>
          {objectUrl ? (
            <a
              href={objectUrl}
              download={document.originalFilename}
              className="business-form__secondary-btn"
              style={{ textDecoration: 'none' }}
            >
              Download
            </a>
          ) : null}
          <button type="button" className="bottom-nav__continue" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default DocumentPreviewModal
