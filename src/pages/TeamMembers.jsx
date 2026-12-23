import { useState, useEffect, useCallback } from "react";
import * as teamService from "../services/teamService";
import useDebounce from "../hooks/useDebounce";
import {
  validateName,
  validateEmail,
  validatePhone,
  sanitizeDigitsOnly,
  blockNonDigitKeys,
  mapServerErrors,
} from "../utils/validators";
import SearchBar from "../components/common/SearchBar";
import Select from "../components/common/Select";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import StatusBadge from "../components/common/StatusBadge";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";

function TeamMemberForm({
  initialValues = {},
  submitLabel = "Save",
  loading = false,
  apiError = "",
  apiErrors = [],
  onClearError,
  onSubmit,
  onCancel,
}) {
  const [name, setName] = useState(initialValues.name || "");
  const [email, setEmail] = useState(initialValues.email || "");
  const [phone, setPhone] = useState(initialValues.phone || "");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (apiErrors.length > 0) {
      setErrors((prev) => ({ ...prev, ...mapServerErrors(apiErrors) }));
    }
  }, [apiErrors]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    const nameErr = validateName(name, { label: "Name", min: 2, max: 100 });
    const emailErr = validateEmail(email, { required: false });
    const phoneErr = validatePhone(phone, { required: false });

    if (nameErr) next.name = nameErr;
    if (emailErr) next.email = emailErr;
    if (phoneErr) next.phone = phoneErr;

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
    };
    if (email.trim()) {
      payload.email = email.trim().toLowerCase();
    } else if (initialValues._id) {
      payload.email = null;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ErrorMessage
        message={apiError}
        errors={apiErrors}
        onDismiss={onClearError}
      />

      <Input
        name="name"
        label="Full Name"
        placeholder="e.g., Meena"
        maxLength={100}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (errors.name) setErrors((p) => ({ ...p, name: "" }));
        }}
        onBlur={() =>
          setErrors((p) => ({
            ...p,
            name: validateName(name, { label: "Name", min: 2, max: 100 }),
          }))
        }
        error={errors.name}
        required
      />

      <Input
        name="email"
        type="email"
        label="Email Address"
        placeholder="e.g., meena@appratech.com"
        maxLength={150}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (errors.email) setErrors((p) => ({ ...p, email: "" }));
        }}
        onBlur={() =>
          setErrors((p) => ({
            ...p,
            email: validateEmail(email, { required: false }),
          }))
        }
        error={errors.email}
        helperText="Optional — used for reference only. Team members do not log in."
      />

      <Input
        name="phone"
        type="tel"
        inputMode="numeric"
        pattern="[0-9]*"
        label="Phone Number"
        placeholder="e.g., 9876543210"
        maxLength={15}
        value={phone}
        onChange={(e) => {
          setPhone(sanitizeDigitsOnly(e.target.value, 15));
          if (errors.phone) setErrors((p) => ({ ...p, phone: "" }));
        }}
        onKeyDown={blockNonDigitKeys}
        onBlur={() =>
          setErrors((p) => ({
            ...p,
            phone: validatePhone(phone, { required: false }),
          }))
        }
        error={errors.phone}
      />

      <div className="d-flex justify-content-end gap-2 mt-4">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading} icon="bi-check2-circle">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function TeamMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState("");

  const [modalMember, setModalMember] = useState(null); // null | {} (create) | member (edit)
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formApiErrors, setFormApiErrors] = useState([]);

  const [statusTarget, setStatusTarget] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (statusFilter) params.isActive = statusFilter;
      const list = await teamService.getTeamMembers(params);
      setMembers(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleSave = async (payload) => {
    setSaving(true);
    setFormError("");
    setFormApiErrors([]);
    try {
      if (modalMember?._id) {
        await teamService.updateTeamMember(modalMember._id, payload);
        setNotice(`Updated "${payload.name}" successfully.`);
      } else {
        await teamService.createTeamMember(payload);
        setNotice(`Added "${payload.name}" to the team.`);
      }
      setModalMember(null);
      await loadMembers();
    } catch (err) {
      setFormError(err.message);
      setFormApiErrors(err.errors || []);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusConfirm = async () => {
    if (!statusTarget) return;
    setStatusLoading(true);
    setError("");
    try {
      const nextActive = !statusTarget.isActive;
      await teamService.updateTeamMemberStatus(statusTarget._id, nextActive);
      setNotice(
        `${statusTarget.name} has been ${
          nextActive ? "activated" : "deactivated"
        }.`
      );
      setStatusTarget(null);
      await loadMembers();
    } catch (err) {
      // Backend returns 409 when active leads are still assigned
      setError(err.message);
      setStatusTarget(null);
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-3">
      {notice && (
        <div
          className="alert border-0 rounded-3 d-flex align-items-center justify-content-between mb-0"
          style={{
            backgroundColor: "var(--crm-light-green)",
            color: "var(--crm-dark-green)",
          }}
        >
          <span>
            <i className="bi bi-check-circle-fill me-2" />
            {notice}
          </span>
          <button
            type="button"
            className="btn-close btn-sm"
            onClick={() => setNotice("")}
            aria-label="Close"
          />
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {/* Toolbar */}
      <div className="crm-card p-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search team members..."
            />
          </div>
          <div className="col-7 col-md-4 col-lg-3">
            <Select
              name="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "true", label: "Active only" },
                { value: "false", label: "Inactive only" },
              ]}
              placeholder="All statuses"
              className="mb-0"
            />
          </div>
          <div className="col-5 col-md-3 col-lg-4 d-flex justify-content-end">
            <Button
              size="sm"
              icon="bi-person-plus"
              className="px-3 py-2"
              onClick={() => {
                setFormError("");
                setModalMember({});
              }}
            >
              Add Member
            </Button>
          </div>
        </div>
      </div>

      {/* Note Banner */}
      <div className="small text-crm-secondary px-1">
        <i className="bi bi-info-circle me-1" />
        Team members are responsible assignees for leads and do not have login
        access. Members with active assigned leads cannot be deactivated until
        those leads are reassigned.
      </div>

      {/* Members List */}
      <div className="crm-card overflow-hidden">
        {loading ? (
          <Loader message="Loading team members..." />
        ) : members.length === 0 ? (
          <EmptyState
            icon="bi-person-badge"
            title="No team members found"
            message="Add responsible team members such as Meena or Rahul to assign leads."
            action={
              <Button
                size="sm"
                icon="bi-person-plus"
                onClick={() => {
                  setFormError("");
                  setModalMember({});
                }}
              >
                Add Team Member
              </Button>
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-responsive d-none d-md-block">
              <table className="table crm-table align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Assigned Leads</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member._id}>
                      <td className="fw-semibold">{member.name}</td>
                      <td className="text-crm-secondary">
                        {member.email || "—"}
                      </td>
                      <td className="text-crm-secondary">
                        {member.phone || "—"}
                      </td>
                      <td>
                        <span className="crm-badge crm-badge-neutral">
                          {member.assignedLeadsCount || 0} active
                        </span>
                      </td>
                      <td>
                        <StatusBadge type="active" value={member.isActive} />
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="d-inline-flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            icon="bi-pencil"
                            onClick={() => {
                              setFormError("");
                              setModalMember(member);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className={
                              member.isActive ? "text-danger" : "text-success"
                            }
                            onClick={() => setStatusTarget(member)}
                          >
                            {member.isActive ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="d-md-none d-flex flex-column">
              {members.map((member) => (
                <div key={member._id} className="p-3 border-bottom">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <div className="fw-bold">{member.name}</div>
                      <div className="small text-crm-secondary">
                        {member.email || member.phone || "No contact info"}
                      </div>
                    </div>
                    <StatusBadge type="active" value={member.isActive} />
                  </div>
                  <div className="small text-crm-muted mb-3">
                    {member.assignedLeadsCount || 0} active lead(s) assigned
                  </div>
                  <div className="d-flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-grow-1"
                      onClick={() => {
                        setFormError("");
                        setModalMember(member);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className={`flex-grow-1 ${
                        member.isActive ? "text-danger" : "text-success"
                      }`}
                      onClick={() => setStatusTarget(member)}
                    >
                      {member.isActive ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalMember && (
        <Modal
          isOpen={Boolean(modalMember)}
          title={modalMember._id ? "Edit Team Member" : "Add Team Member"}
          subtitle={
            modalMember._id
              ? `Updating ${modalMember.name}`
              : "Create a new assignee for lead management"
          }
          onClose={() => !saving && setModalMember(null)}
        >
          <TeamMemberForm
            initialValues={modalMember}
            submitLabel={modalMember._id ? "Update Member" : "Add Member"}
            loading={saving}
            apiError={formError}
            apiErrors={formApiErrors}
            onClearError={() => {
              setFormError("");
              setFormApiErrors([]);
            }}
            onSubmit={handleSave}
            onCancel={() => setModalMember(null)}
          />
        </Modal>
      )}

      {/* Activate / Deactivate Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        title={
          statusTarget?.isActive
            ? "Deactivate Team Member"
            : "Activate Team Member"
        }
        message={
          statusTarget?.isActive
            ? `Deactivate "${statusTarget?.name}"? They will no longer appear in lead assignment dropdowns. If active leads are still assigned, you will be asked to reassign them first.`
            : `Reactivate "${statusTarget?.name}" so they can be assigned new leads again?`
        }
        confirmLabel={statusTarget?.isActive ? "Deactivate" : "Activate"}
        confirmVariant={statusTarget?.isActive ? "danger" : "primary"}
        loading={statusLoading}
        onConfirm={handleStatusConfirm}
        onCancel={() => !statusLoading && setStatusTarget(null)}
      />
    </div>
  );
}

export default TeamMembers;
