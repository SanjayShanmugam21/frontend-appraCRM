export const OPEN_STAGE_SET = new Set([
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "PROPOSAL_SENT",
]);

export const recomputeSummary = (stages, openSet = OPEN_STAGE_SET) =>
  stages.reduce(
    (acc, col) => {
      acc.totalLeads += col.count;
      acc.totalExpectedValue += col.totalExpectedValue;
      if (openSet.has(col.stage)) {
        acc.openPipelineValue += col.totalExpectedValue;
      }
      if (col.stage === "WON") {
        acc.wonValue += col.totalExpectedValue;
      }
      return acc;
    },
    {
      totalLeads: 0,
      totalExpectedValue: 0,
      openPipelineValue: 0,
      wonValue: 0,
    }
  );
