
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

const fields = {
  name: {
    input: document.getElementById("name"),
    validate: (value) => (value.length >= 2 ? "" : "Please enter your name (at least 2 letters)."),
  },
  email: {
    input: document.getElementById("email"),
    
    validate: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Please enter a valid email address.",
  },
  message: {
    input: document.getElementById("message"),
    validate: (value) =>
      value.length >= 10 ? "" : "Your message should have at least 10 characters.",
  },
};

function checkField(name) {
  const { input, validate } = fields[name];
  const errorText = validate(input.value.trim());
  const errorElement = document.getElementById(`${name}-error`);

  errorElement.textContent = errorText;
  input.setAttribute("aria-invalid", errorText ? "true" : "false");
  return errorText === "";
}

Object.keys(fields).forEach((name) => {
  const { input } = fields[name];
  input.addEventListener("blur", () => checkField(name));
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") checkField(name);
  });
});


contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const results = Object.keys(fields).map(checkField);
  const allValid = results.every(Boolean);

  if (!allValid) {
    formStatus.textContent = "Please fix the highlighted fields.";
    formStatus.className = "form-status is-error";
    
    const firstInvalid = contactForm.querySelector("[aria-invalid='true']");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const saved = saveContactMessage({
    name: fields.name.input.value.trim(),
    email: fields.email.input.value.trim(),
    message: fields.message.input.value.trim(),
  });

  if (saved) {
    const firstName = fields.name.input.value.trim().split(" ")[0];
    formStatus.textContent = `Thanks, ${firstName}! Your message was sent.`;
    formStatus.className = "form-status is-success";
    contactForm.reset();
    Object.values(fields).forEach(({ input }) => input.removeAttribute("aria-invalid"));
  } else {
    formStatus.textContent = "Sorry, your message could not be sent. Please try again.";
    formStatus.className = "form-status is-error";
  }
});
