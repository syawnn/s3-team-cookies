// Shared checkout validation
// Owner: 2410376

export function validateCheckout(values) {
  const errors = {};

  if (
    typeof values.name !== "string" ||
    values.name.trim().length < 3
  ) {
    errors.name = "Enter your name (at least 3 characters).";
  }

  if (!values.mahallah) {
    errors.mahallah = "Choose your mahallah.";
  }

  if (!values.pickupTime) {
    errors.pickupTime = "Choose a pickup time.";
  } else {
    const validTime =
      /^(0[7-9]|1[0-9]|2[01]):[0-5][0-9]$|^22:00$/;

    if (!validTime.test(values.pickupTime)) {
      errors.pickupTime =
        "Pickup must be between 7:00 am and 10:00 pm.";
    }
  }

  return errors;
}