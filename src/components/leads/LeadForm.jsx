import { useState, useEffect } from "react";
import { LEAD_SOURCES, MAIN_REQUIREMENTS } from "../../utils/constants";
import { toDateTimeLocalValue } from "../../utils/formatDate";
import {
  validateName,
  validatePhone,
  validateEmail,
  validateExpectedValue,
  validateOptionalText,
  validateDateTime,
  sanitizeDigitsOnly,
  sanitizeDecimalNumber,
  blockNonDigitKeys,
  blockNonDecimalKeys,
  mapServerErrors,
} from "../../utils/validators";
import Input from "../common/Input";
import Select from "../common/Select";
import Button from "../common/Button";
import ErrorMessage from "../common/ErrorMessage";

function LeadForm({
  initialValues = {},
  teamMembers = [],
  submitLabel = "Save Lead",
  loading = false,
  apiError = "",
  apiErrors = [],
  onClearError,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    contactName: initialValues.contactName || "",
    phone: initialValues.phone || "",
    company: initialValues.company || "",
    email: initialValues.email || "",
    source: initialValues.source || "Website",
    expectedValue:
      initialValues.expectedValue !== undefined &&
      initialValues.expectedValue !== null
        ? String(initialValues.expectedValue)
        : "",
    owner: initialValues.owner?._id || initialValues.owner || "",
    nextFollowUp: toDateTimeLocalValue(initialValues.nextFollowUp),
    mainRequirement: initialValues.mainRequirement || "",
    requirement: initialValues.requirement || "",
  });
  const [errors, setErrors] = useState({});

  // Sync backend Zod field errors directly into each input
  useEffect(() => {
    if (apiErrors.length > 0) {
      setErrors((prev) => ({ ...prev, ...mapServerErrors(apiErrors) }));
    }
  }, [apiErrors]);

  const validateSingleField = (name, value) => {
    switch (name) {
      case "contactName":
        return validateName(value, { label: "Contact name", min: 1, max: 120 });
      case "phone":
        return validatePhone(value, { required: true });
      case "company":
        return validateOptionalText(value, { label: "Company name", max: 150 });
      case "email":
        return validateEmail(value, { required: false });
      case "source":
        return value ? validateOptionalText(value, { label: "Source", max: 60 }) : "Please select a source";
      case "expectedValue":
        return validateExpectedValue(value);
      case "owner":
        return value ? "" : "Please assign an active team member";
      case "nextFollowUp":
        return validateDateTime(value, { required: false, label: "Next follow-up" });
      case "mainRequirement":
        return value
          ? MAIN_REQUIREMENTS.includes(value)
            ? ""
            : "Please select a valid main requirement"
          : "Main requirement is required";
      case "requirement":
        return validateOptionalText(value, { label: "Requirement", max: 2000 });
      default:
        return "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let nextValue = value;
    if (name === "phone") {
      nextValue = sanitizeDigitsOnly(value, 15);
    } else if (name === "expectedValue") {
      nextValue = sanitizeDecimalNumber(value);
    }
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({
      ...prev,
      [name]: validateSingleField(name, value),
    }));
  };

  const validateAll = () => {
    const next = {};
    for (const key of Object.keys(form)) {
      const msg = validateSingleField(key, form[key]);
      if (msg) next[key] = msg;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateAll()) return;

    const payload = {
      contactName: form.contactName.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      source: form.source || "Other",
      expectedValue:
        form.expectedValue === "" ? 0 : Number(form.expectedValue),
      owner: form.owner,
      mainRequirement: form.mainRequirement,
      requirement: form.requirement.trim(),
    };

    if (form.email.trim()) {
      payload.email = form.email.trim().toLowerCase();
    } else if (initialValues._id) {
      payload.email = null;
    }

    if (form.nextFollowUp) {
      payload.nextFollowUp = new Date(form.nextFollowUp).toISOString();
    } else if (initialValues._id) {
      payload.nextFollowUp = null;
    }

    onSubmit(payload);
  };

  const ownerOptions = teamMembers.map((member) => ({
    value: member._id,
    label: member.name,
  }));

  const sourceOptions = LEAD_SOURCES.map((source) => ({
    value: source,
    label: source,
  }));

  const mainRequirementOptions = MAIN_REQUIREMENTS.map((req) => ({
    value: req,
    label: req,
  }));

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ErrorMessage
        message={apiError}
        errors={apiErrors}
        onDismiss={onClearError}
      />

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <Input
            name="contactName"
            label="Contact Name"
            placeholder="e.g., Arun Kumar"
            maxLength={120}
            value={form.contactName}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.contactName}
            className="mb-0"
            required
          />
        </div>

        <div className="col-12 col-md-6">
          <Input
            name="phone"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            label="Phone Number"
            placeholder="e.g., 9876543210"
            maxLength={15}
            value={form.phone}
            onChange={handleChange}
            onKeyDown={blockNonDigitKeys}
            onBlur={handleBlur}
            error={errors.phone}
            className="mb-0"
            required
          />
        </div>

        <div className="col-12 col-md-6">
          <Input
            name="company"
            label="Company"
            placeholder="e.g., Alpha Solutions Pvt Ltd"
            maxLength={150}
            value={form.company}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.company}
            className="mb-0"
          />
        </div>

        <div className="col-12 col-md-6">
          <Input
            name="email"
            type="email"
            label="Email Address"
            placeholder="e.g., arun@company.com"
            maxLength={150}
            value={form.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
            className="mb-0"
          />
        </div>

        <div className="col-12 col-md-4">
          <Select
            name="source"
            label="Enquiry Source"
            value={form.source}
            onChange={handleChange}
            onBlur={handleBlur}
            options={sourceOptions}
            error={errors.source}
            className="mb-0"
          />
        </div>

        <div className="col-12 col-md-4">
          <Input
            name="expectedValue"
            type="text"
            inputMode="decimal"
            label="Expected Value (₹)"
            placeholder="e.g., 75000"
            value={form.expectedValue}
            onChange={handleChange}
            onKeyDown={blockNonDecimalKeys}
            onBlur={handleBlur}
            error={errors.expectedValue}
            className="mb-0"
          />
        </div>

        <div className="col-12 col-md-4">
          <Select
            name="owner"
            label="Assigned Owner"
            value={form.owner}
            onChange={handleChange}
            onBlur={handleBlur}
            options={ownerOptions}
            placeholder="Select team member"
            error={errors.owner}
            className="mb-0"
            required
          />
        </div>

        <div className="col-12 col-md-6">
          <Select
            name="mainRequirement"
            label="Main Requirement"
            value={form.mainRequirement}
            onChange={handleChange}
            onBlur={handleBlur}
            options={mainRequirementOptions}
            placeholder="Select Main Requirement"
            error={errors.mainRequirement}
            className="mb-0"
            required
          />
        </div>

        <div className="col-12 col-md-6">
          <Input
            name="nextFollowUp"
            type="datetime-local"
            label="Next Follow-up"
            value={form.nextFollowUp}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.nextFollowUp}
            className="mb-0"
          />
        </div>

        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label htmlFor="lead-requirement" className="form-label mb-0">
              Requirement Details
            </label>
            <span className="small text-crm-muted">
              {form.requirement.length} / 2000
            </span>
          </div>
          <textarea
            id="lead-requirement"
            name="requirement"
            rows={4}
            maxLength={2000}
            className={`form-control ${errors.requirement ? "is-invalid" : ""}`}
            placeholder="Enter detailed customer requirements (e.g., 5-page business website with contact form and admin dashboard)..."
            value={form.requirement}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {errors.requirement && (
            <div className="invalid-feedback d-block mt-1">
              {errors.requirement}
            </div>
          )}
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading} icon="bi-check2-circle">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default LeadForm;
