import './BottomNavigation.css'

function BottomNavigation({
  onBack,
  onSaveLater,
  formId,
  continueLabel = 'Save and continue',
  hideBack = false,
  hideSaveLater = false,
  saving = false,
  disabled = false,
  onContinueClick,
}) {
  return (
    <nav className="bottom-nav" aria-label="Form actions">
      <div className="bottom-nav__inner">
        {!hideBack ? (
          <button type="button" className="bottom-nav__link" onClick={onBack} disabled={saving}>
            Back
          </button>
        ) : (
          <span />
        )}
        <div className="bottom-nav__actions">
          {!hideSaveLater ? (
            <button
              type="button"
              className="bottom-nav__link"
              onClick={onSaveLater}
              disabled={saving || disabled}
            >
              Save and finish later
            </button>
          ) : null}
          {formId ? (
            <button
              type="submit"
              form={formId}
              className="bottom-nav__continue"
              disabled={saving || disabled}
            >
              {saving ? 'Saving...' : continueLabel}
            </button>
          ) : (
            <button
              type="button"
              className="bottom-nav__continue"
              onClick={onContinueClick}
              disabled={saving || disabled}
            >
              {saving ? 'Saving...' : continueLabel}
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default BottomNavigation
