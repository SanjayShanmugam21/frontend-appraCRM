import { getLeads, getLeadActivities } from "./leadService";

export const getActivitiesForLead = getLeadActivities;

/**
 * Aggregates recent real LeadActivity entries from the latest updated leads.
 * Avoids requiring a separate global backend endpoint while displaying real DB history.
 */
export const getRecentActivities = async (leadLimit = 4, itemLimit = 6) => {
  const { leads } = await getLeads({
    sortBy: "updatedAt",
    sortOrder: "desc",
    limit: leadLimit,
    page: 1,
  });

  if (!leads.length) return [];

  const results = await Promise.allSettled(
    leads.map(async (lead) => {
      const activities = await getLeadActivities(lead._id);
      return activities.map((activity) => ({
        ...activity,
        leadInfo: {
          _id: lead._id,
          contactName: lead.contactName,
          company: lead.company,
        },
      }));
    })
  );

  return results
    .filter((res) => res.status === "fulfilled")
    .flatMap((res) => res.value)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, itemLimit);
};
