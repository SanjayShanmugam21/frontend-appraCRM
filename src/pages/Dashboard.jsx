import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import * as dashboardService from "../services/dashboardService";
import * as followUpService from "../services/followUpService";
import { getRecentActivities } from "../services/activityService";
import { ACTIVITY_LABELS, STAGE_META } from "../utils/constants";
import { formatCurrency } from "../utils/formatCurrency";
import { formatTime, formatDate, formatRelativeTime } from "../utils/formatDate";
import StatCard from "../components/dashboard/StatCard";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";

function FollowUpList({ items, bucket, completingId, onComplete }) {
  if (!items.length) {
    return (
      <EmptyState
        icon={bucket === "overdue" ? "bi-check2-all" : "bi-calendar-check"}
        title={
          bucket === "overdue"
            ? "No overdue follow-ups"
            : "All clear for today"
        }
        message={
          bucket === "overdue"
            ? "Great work — you have no missed follow-up calls."
            : "No follow-ups are scheduled for today."
        }
      />
    );
  }

  return (
    <div className="d-flex flex-column">
      {items.map((item, idx) => {
        const phone = item.lead?.phone || "";
        const waDigits = phone.replace(/\D/g, "");
        return (
          <div
            key={item._id}
            className={`d-flex align-items-start justify-content-between gap-3 py-3 ${
              idx < items.length - 1 ? "border-bottom" : ""
            }`}
          >
            <div className="min-w-0 flex-grow-1">
              <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                <Link
                  to={`/leads/${item.lead?._id}`}
                  className="fw-semibold text-truncate"
                  style={{ color: "var(--crm-text)" }}
                >
                  {item.lead?.contactName || "Unknown Lead"}
                </Link>
                {item.lead?.company && (
                  <span className="small text-crm-muted">
                    · {item.lead.company}
                  </span>
                )}
              </div>
              <div className="small text-crm-secondary mb-1 text-truncate">
                {item.description}
              </div>
              <div className="d-flex align-items-center gap-3 flex-wrap small text-crm-muted">
                <span>
                  <i className="bi bi-clock me-1" />
                  {bucket === "overdue"
                    ? formatDate(item.scheduledAt)
                    : formatTime(item.scheduledAt)}
                </span>
                {item.lead?.owner?.name && (
                  <span>
                    <i className="bi bi-person me-1" />
                    {item.lead.owner.name}
                  </span>
                )}
              </div>
            </div>

            <div className="d-flex align-items-center gap-1 flex-shrink-0">
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="btn btn-sm btn-crm-outline px-2 py-1"
                  title="Call lead"
                  aria-label="Call lead"
                >
                  <i className="bi bi-telephone" />
                </a>
              )}
              {waDigits && (
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-crm-outline px-2 py-1"
                  title="WhatsApp lead"
                  aria-label="WhatsApp lead"
                >
                  <i className="bi bi-whatsapp" />
                </a>
              )}
              <button
                type="button"
                className="btn btn-sm btn-crm-primary px-2 py-1"
                disabled={completingId === item._id}
                onClick={() => onComplete(item._id)}
                title="Mark completed"
                aria-label="Mark completed"
              >
                {completingId === item._id ? (
                  <span className="spinner-border spinner-border-sm" />
                ) : (
                  <i className="bi bi-check-lg" />
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [todayFollowUps, setTodayFollowUps] = useState([]);
  const [overdueFollowUps, setOverdueFollowUps] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [completingId, setCompletingId] = useState(null);

  const loadDashboardData = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const [dashData, todayData, overdueData, activitiesData] =
        await Promise.all([
          dashboardService.getDashboard(),
          followUpService.getFollowUps({ bucket: "today" }),
          followUpService.getFollowUps({ bucket: "overdue" }),
          getRecentActivities(4, 6),
        ]);

      setDashboard(dashData);
      setTodayFollowUps(todayData);
      setOverdueFollowUps(overdueData);
      setRecentActivities(activitiesData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleCompleteFollowUp = async (followUpId) => {
    setCompletingId(followUpId);
    setError("");
    try {
      await followUpService.completeFollowUp(followUpId);
      await loadDashboardData({ silent: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setCompletingId(null);
    }
  };

  if (loading) {
    return <Loader message="Loading dashboard statistics..." />;
  }

  const summary = dashboard?.summary || {
    totalActiveLeads: 0,
    newLeads: 0,
    openLeads: 0,
    wonDeals: 0,
    lostLeads: 0,
    totalExpectedPipelineValue: 0,
    totalWonDealValue: 0,
    todaysFollowUps: 0,
    overdueFollowUps: 0,
  };
  const stageBreakdown = dashboard?.pipelineStageBreakdown || [];
  const sourceBreakdown = dashboard?.leadSourceBreakdown || [];
  const totalLeadsForBar = Math.max(summary.totalActiveLeads, 1);

  return (
    <div className="d-flex flex-column gap-4">
      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {/* Quick Actions Strip */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex flex-wrap gap-2">
          <Link to="/leads/new" className="btn btn-crm-primary btn-sm px-3 py-2">
            <i className="bi bi-plus-lg me-2" />
            Add Lead
          </Link>
          <Link to="/leads" className="btn btn-crm-outline btn-sm px-3 py-2">
            <i className="bi bi-people me-2" />
            View All Leads
          </Link>
          <Link to="/pipeline" className="btn btn-crm-outline btn-sm px-3 py-2">
            <i className="bi bi-kanban me-2" />
            View Pipeline
          </Link>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon="bi-arrow-clockwise"
          loading={refreshing}
          onClick={() => loadDashboardData({ silent: true })}
        >
          Refresh
        </Button>
      </div>

      {/* KPI Stat Cards */}
      <div className="row g-3">
        <div className="col-6 col-xl-4">
          <StatCard
            label="Total Active Leads"
            value={summary.totalActiveLeads}
            icon="bi-people"
            subtext={`${summary.lostLeads} lost · archived excluded`}
          />
        </div>
        <div className="col-6 col-xl-4">
          <StatCard
            label="New Leads"
            value={summary.newLeads}
            icon="bi-stars"
            subtext="Awaiting initial contact"
          />
        </div>
        <div className="col-6 col-xl-4">
          <StatCard
            label="Open Leads"
            value={summary.openLeads}
            icon="bi-hourglass-split"
            subtext="New through Proposal Sent"
          />
        </div>
        <div className="col-6 col-xl-4">
          <StatCard
            label="Won Deals"
            value={summary.wonDeals}
            icon="bi-trophy"
            subtext="Closed-won opportunities"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <StatCard
            label="Total Pipeline Value"
            value={formatCurrency(summary.totalExpectedPipelineValue)}
            icon="bi-graph-up-arrow"
            subtext="Open leads expected value"
            highlight
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <StatCard
            label="Won Deal Value"
            value={formatCurrency(summary.totalWonDealValue)}
            icon="bi-currency-rupee"
            subtext="Closed-won total value"
          />
        </div>
      </div>

      {/* Today's & Overdue Follow-ups */}
      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <section className="crm-card p-3 p-sm-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="d-flex align-items-center gap-2">
                <h2 className="h6 fw-bold mb-0">Today&apos;s Follow-ups</h2>
                <span className="crm-badge crm-badge-warning">
                  {summary.todaysFollowUps}
                </span>
              </div>
              <Link to="/follow-ups" className="small fw-medium">
                View all
              </Link>
            </div>
            <FollowUpList
              items={todayFollowUps}
              bucket="today"
              completingId={completingId}
              onComplete={handleCompleteFollowUp}
            />
          </section>
        </div>

        <div className="col-12 col-lg-6">
          <section className="crm-card p-3 p-sm-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="d-flex align-items-center gap-2">
                <h2 className="h6 fw-bold mb-0">Overdue Follow-ups</h2>
                <span className="crm-badge crm-badge-danger">
                  {summary.overdueFollowUps}
                </span>
              </div>
              <Link to="/follow-ups" className="small fw-medium">
                Manage
              </Link>
            </div>
            <FollowUpList
              items={overdueFollowUps}
              bucket="overdue"
              completingId={completingId}
              onComplete={handleCompleteFollowUp}
            />
          </section>
        </div>
      </div>

      {/* Pipeline Stage & Lead Source Breakdown */}
      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <section className="crm-card p-3 p-sm-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Pipeline Stage Breakdown</h2>
              <Link to="/pipeline" className="small fw-medium">
                Open board
              </Link>
            </div>

            {stageBreakdown.length === 0 ? (
              <EmptyState
                icon="bi-kanban"
                title="No pipeline data"
                message="Add your first lead to start tracking stages."
              />
            ) : (
              <div className="d-flex flex-column gap-3">
                {stageBreakdown.map((row) => {
                  const pct = Math.round((row.count / totalLeadsForBar) * 100);
                  const meta = STAGE_META[row.stage] || { label: row.stage };
                  return (
                    <div key={row.stage}>
                      <div className="d-flex justify-content-between align-items-center small mb-1">
                        <span className="fw-medium">{meta.label}</span>
                        <span className="text-crm-secondary">
                          <strong>{row.count}</strong> ·{" "}
                          {formatCurrency(row.totalExpectedValue)}
                        </span>
                      </div>
                      <div
                        className="progress"
                        style={{ height: "8px", backgroundColor: "#edf1f0" }}
                      >
                        <div
                          className="progress-bar"
                          role="progressbar"
                          style={{
                            width: `${row.count === 0 ? 0 : Math.max(pct, 4)}%`,
                            backgroundColor:
                              row.stage === "LOST"
                                ? "#c75151"
                                : row.stage === "WON"
                                ? "var(--crm-dark-green)"
                                : "var(--crm-green)",
                          }}
                          aria-valuenow={pct}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="col-12 col-lg-5">
          <section className="crm-card p-3 p-sm-4 h-100">
            <h2 className="h6 fw-bold mb-3">Lead Source Breakdown</h2>

            {sourceBreakdown.length === 0 ? (
              <EmptyState
                icon="bi-pie-chart"
                title="No lead sources yet"
                message="Source metrics appear automatically once you add leads."
              />
            ) : (
              <div className="d-flex flex-column gap-3">
                {sourceBreakdown.map((row) => {
                  const pct = Math.round((row.count / totalLeadsForBar) * 100);
                  return (
                    <div key={row.source}>
                      <div className="d-flex justify-content-between align-items-center small mb-1">
                        <span className="fw-medium">{row.source}</span>
                        <span className="text-crm-secondary">
                          <strong>{row.count}</strong> ({pct}%) ·{" "}
                          {formatCurrency(row.totalExpectedValue)}
                        </span>
                      </div>
                      <div
                        className="progress"
                        style={{ height: "7px", backgroundColor: "#edf1f0" }}
                      >
                        <div
                          className="progress-bar"
                          style={{
                            width: `${Math.max(pct, 4)}%`,
                            backgroundColor: "var(--crm-green)",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Recent Lead Activities */}
      <section className="crm-card p-3 p-sm-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h6 fw-bold mb-0">Recent Lead Activities</h2>
          <Link to="/leads" className="small fw-medium">
            Browse leads
          </Link>
        </div>

        {recentActivities.length === 0 ? (
          <EmptyState
            icon="bi-clock-history"
            title="No recent activity"
            message="Lead creation, stage updates, notes, and follow-ups will appear here."
          />
        ) : (
          <div className="d-flex flex-column">
            {recentActivities.map((activity, idx) => (
              <div
                key={activity._id}
                className={`d-flex align-items-start gap-3 py-2 ${
                  idx < recentActivities.length - 1 ? "border-bottom" : ""
                }`}
              >
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 mt-1"
                  style={{
                    width: "30px",
                    height: "30px",
                    backgroundColor: "var(--crm-light-green)",
                    color: "var(--crm-dark-green)",
                    fontSize: "0.85rem",
                  }}
                >
                  <i className="bi bi-activity" />
                </span>
                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
                    <span className="small fw-semibold">
                      {ACTIVITY_LABELS[activity.activityType] ||
                        activity.activityType}
                      {activity.leadInfo?.contactName && (
                        <>
                          {" · "}
                          <Link to={`/leads/${activity.leadInfo._id}`}>
                            {activity.leadInfo.contactName}
                          </Link>
                        </>
                      )}
                    </span>
                    <span className="small text-crm-muted">
                      {formatRelativeTime(activity.createdAt)}
                    </span>
                  </div>
                  <div className="small text-crm-secondary">
                    {activity.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
