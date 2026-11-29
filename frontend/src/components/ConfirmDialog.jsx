import { createPortal } from 'react-dom'
import '../styles/ConfirmDialog.css'

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return createPortal(
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <p className="dialog-message">{message}</p>
        <div className="dialog-actions">
          <button onClick={onCancel}>Cancel</button>
          <button className="dialog-confirm" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default ConfirmDialog
