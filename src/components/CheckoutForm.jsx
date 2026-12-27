import { useState } from 'react'
import { validateCheckout } from '../validation.js'

const MAHALLAHS = ['Ali', 'Aminah', 'Faruq', 'Asiah', 'Bilal', 'Hafsa', 'Uthman', 'Zubair']


// A CONTROLLED form: every input's value comes from state, and every change updates state.
function CheckoutForm({ defaultName = '', onPlaceOrder }) {
  const [values, setValues] = useState({ name: defaultName, mahallah: '', pickupTime: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const found = validateCheckout(values);
    setErrors(found);
    setSubmitError("");

    if (Object.keys(found).length > 0) return;

    setSubmitting(true);

    try {
      await onPlaceOrder(values);
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h3>Checkout</h3>

      <label htmlFor="name">Name</label>
      <input id="name" name="name" value={values.name} onChange={handleChange} />
      {errors.name && <p className="field-error">{errors.name}</p>}

      <label htmlFor="mahallah">Mahallah</label>
      <select id="mahallah" name="mahallah" value={values.mahallah} onChange={handleChange}>
        <option value="">Select…</option>
        {MAHALLAHS.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
      {errors.mahallah && <p className="field-error">{errors.mahallah}</p>}

      <label htmlFor="pickupTime">Pickup time</label>
      <input id="pickupTime" name="pickupTime" type="time" value={values.pickupTime} onChange={handleChange} />
      {errors.pickupTime && <p className="field-error">{errors.pickupTime}</p>}

      {submitError && (
        <p className="field-error" role="alert">
          {submitError}
        </p>
      )}

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Placing order…" : "Place order"}
      </button>
    </form>
  )
}

export default CheckoutForm
