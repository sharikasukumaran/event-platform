
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[0-9\s()-]+$/;

const FIELD_TYPES = [
  "short_text",
  "long_text",
  "email",
  "phone",
  "number",
  "dropdown",
  "radio",
  "checkbox",
  "date",
];

const CHOICE_TYPES = ["dropdown", "radio", "checkbox"];

function result(errors = {}) {
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isBlank(value) {
  return (
    value === null ||
    value === undefined ||
    (typeof value === "string" && !value.trim()) ||
    (Array.isArray(value) && value.length === 0)
  );
}

function validEmail(value) {
  return EMAIL_REGEX.test(text(value)) && text(value).length <= 254;
}

function validPhone(value) {
  const valueText = text(value);
  const digits = valueText.replace(/\D/g, "");
  return PHONE_REGEX.test(valueText) && digits.length >= 7 && digits.length <= 15;
}

function validDate(value) {
  if (typeof value !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function todayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toOptions(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value.split("\n").map((item) => item.trim()).filter(Boolean);
  }

  return [];
}

function validateSignup(values = {}) {
  const errors = {};

  if (text(values.organization_name).length < 2) {
    errors.organization_name = "Organization name must contain at least 2 characters.";
  } else if (text(values.organization_name).length > 200) {
    errors.organization_name = "Organization name cannot exceed 200 characters.";
  }

  if (text(values.username).length < 3) {
    errors.username = "Username must contain at least 3 characters.";
  } else if (text(values.username).length > 150) {
    errors.username = "Username cannot exceed 150 characters.";
  }

  if (!validEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!isBlank(values.phone) && !validPhone(values.phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (text(values.password).length < 8) {
    errors.password = "Password must contain at least 8 characters.";
  }

  if (values.password !== values.confirm_password) {
    errors.confirm_password = "Passwords do not match.";
  }

  return result(errors);
}

function validateLogin(values = {}) {
  const errors = {};

  if (isBlank(values.username)) {
    errors.username = "Username is required.";
  }

  if (isBlank(values.password)) {
    errors.password = "Password is required.";
  }

  return result(errors);
}

function validateEvent(values = {}) {
  const errors = {};

  if (text(values.name).length < 3) {
    errors.name = "Event name must contain at least 3 characters.";
  } else if (text(values.name).length > 200) {
    errors.name = "Event name cannot exceed 200 characters.";
  }

  if (isBlank(values.description)) {
    errors.description = "Event description is required.";
  }

  if (!validDate(values.date)) {
    errors.date = "Select a valid event date.";
  } else if (values.date < todayLocal()) {
    errors.date = "Event date cannot be in the past.";
  }

  if (isBlank(values.start_time)) {
    errors.start_time = "Start time is required.";
  }

  if (isBlank(values.end_time)) {
    errors.end_time = "End time is required.";
  } else if (
    !isBlank(values.start_time) &&
    values.end_time <= values.start_time
  ) {
    errors.end_time = "End time must be later than start time.";
  }

  const isOnline =
    values.is_online === true ||
    values.is_online === "true" ||
    values.is_online === "on" ||
    values.is_online === 1;

  if (!isOnline && isBlank(values.venue)) {
    errors.venue = "Venue is required for an offline event.";
  }

  if (
    !isBlank(values.contact_email) &&
    !validEmail(values.contact_email)
  ) {
    errors.contact_email = "Enter a valid contact email.";
  }

  if (!isBlank(values.max_registrations)) {
    const maximum = Number(values.max_registrations);

    if (!Number.isInteger(maximum) || maximum < 1) {
      errors.max_registrations =
        "Maximum registrations must be a whole number greater than zero.";
    }
  }

  return result(errors);
}

function validateLandingSection(values = {}) {
  const errors = {};

  if (
    isBlank(values.title) &&
    isBlank(values.content) &&
    !values.image
  ) {
    errors.title = "Add a section title, content or image.";
  }

  if (text(values.title).length > 200) {
    errors.title = "Section title cannot exceed 200 characters.";
  }

  if (text(values.content).length > 10000) {
    errors.content = "Section content is too long.";
  }

  if (values.image instanceof File) {
    const imageError = validateImageFile(values.image);
    if (imageError) errors.image = imageError;
  }

  return result(errors);
}

function validateRegistrationField(values = {}) {
  const errors = {};
  const label = text(values.label);
  const type = values.field_type;
  const options = toOptions(values.options);

  if (!label) {
    errors.label = "Field label is required.";
  } else if (label.length > 200) {
    errors.label = "Field label cannot exceed 200 characters.";
  }

  if (!FIELD_TYPES.includes(type)) {
    errors.field_type = "Select a valid field type.";
  }

  if (CHOICE_TYPES.includes(type)) {
    if (options.length < 2) {
      errors.options = "Add at least two choices, one per line.";
    } else {
      const unique = new Set(options.map((option) => option.toLowerCase()));

      if (unique.size !== options.length) {
        errors.options = "Options cannot contain duplicates.";
      }
    }
  }

  return result(errors);
}

function validateTicketCategory(values = {}) {
  const errors = {};

  if (!text(values.name)) {
    errors.name = "Ticket category name is required.";
  } else if (text(values.name).length > 100) {
    errors.name = "Ticket category name cannot exceed 100 characters.";
  }

  const quantity = Number(values.quantity);

  if (
    isBlank(values.quantity) ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    errors.quantity = "Ticket quantity must be a whole number greater than zero.";
  }

  if (
    values.registration_start &&
    Number.isNaN(new Date(values.registration_start).getTime())
  ) {
    errors.registration_start = "Enter a valid registration start date and time.";
  }

  if (
    values.registration_end &&
    Number.isNaN(new Date(values.registration_end).getTime())
  ) {
    errors.registration_end = "Enter a valid registration end date and time.";
  }

  if (
    values.registration_start &&
    values.registration_end &&
    new Date(values.registration_end) <= new Date(values.registration_start)
  ) {
    errors.registration_end =
      "Registration end must be later than registration start.";
  }

  return result(errors);
}

function validateImageFile(file, maxSizeMB = 5) {
  if (!file) return "";

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    return "Only JPG, PNG and WEBP images are allowed.";
  }

  if (file.size > maxSizeMB * 1024 * 1024) {
    return `Image size must not exceed ${maxSizeMB} MB.`;
  }

  return "";
}

function validateCustomAnswer(field, value) {
  const type = field.field_type;
  const required = Boolean(field.is_required ?? field.required);
  const label = field.label || "This field";
  const options = toOptions(field.options);

  if (required && isBlank(value)) {
    return `${label} is required.`;
  }

  if (isBlank(value)) return "";

  if (type === "short_text" && text(value).length > 500) {
    return `${label} cannot exceed 500 characters.`;
  }

  if (type === "long_text" && text(value).length > 5000) {
    return `${label} cannot exceed 5000 characters.`;
  }

  if (type === "email" && !validEmail(value)) {
    return `Enter a valid email address for ${label}.`;
  }

  if (type === "phone" && !validPhone(value)) {
    return `Enter a valid phone number for ${label}.`;
  }

  if (type === "number" && !Number.isFinite(Number(value))) {
    return `${label} must be a valid number.`;
  }

  if (type === "date" && !validDate(value)) {
    return `Select a valid date for ${label}.`;
  }

  if (type === "dropdown" || type === "radio") {
    if (!options.includes(String(value))) {
      return `Select a valid option for ${label}.`;
    }
  }

  if (type === "checkbox") {
    if (!Array.isArray(value)) {
      return `Select valid options for ${label}.`;
    }

    if (value.some((item) => !options.includes(String(item)))) {
      return `One or more selections for ${label} are invalid.`;
    }
  }

  return "";
}

function validatePublicRegistration(values = {}, fields = []) {
  const errors = {};

  if (text(values.full_name).length < 2) {
    errors.full_name = "Enter your full name.";
  } else if (text(values.full_name).length > 150) {
    errors.full_name = "Name cannot exceed 150 characters.";
  }

  if (!validEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!validPhone(values.phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (isBlank(values.ticket_category)) {
    errors.ticket_category = "Select a ticket category.";
  }

  const answers = values.answers || {};

  fields.forEach((field) => {
    const key = String(field.id);
    const value = Object.prototype.hasOwnProperty.call(answers, key)
      ? answers[key]
      : answers[field.label];

    const message = validateCustomAnswer(field, value);

    if (message) {
      errors[`field_${field.id}`] = message;
    }
  });

  return result(errors);
}

export {
  validateSignup,
  validateLogin,
  validateEvent,
  validateLandingSection,
  validateRegistrationField,
  validateTicketCategory,
  validatePublicRegistration,
  validateImageFile,
};
