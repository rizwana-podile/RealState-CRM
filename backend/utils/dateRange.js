const VALID_FILTERS = ['Today', 'Week', 'Month', 'Quarter', 'Year', 'All', 'Custom'];

/**
 * Compute start and end Date bounds for a single calendar day without mutating inputs.
 */
function getDayBounds(dateInput) {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return { error: 'Invalid date parameter' };
  }
  const start = new Date(parsed.getTime());
  start.setHours(0, 0, 0, 0);
  const end = new Date(parsed.getTime());
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/**
 * Compute report date bounds without mutating the reference `now` Date.
 * Validates custom ranges so invalid dates or inverted ranges return an error.
 */
function getReportDateRange(filter = 'Month', customFrom, customTo, referenceDate = new Date()) {
  if (!VALID_FILTERS.includes(filter)) {
    return { error: `Invalid dateFilter: ${filter}` };
  }

  const base = new Date(referenceDate.getTime());
  let from = new Date(0);
  let to = new Date(base.getTime());

  if (filter === 'Today') {
    from = new Date(base.getTime());
    from.setHours(0, 0, 0, 0);
  } else if (filter === 'Week') {
    from = new Date(base.getTime());
    from.setDate(from.getDate() - 7);
  } else if (filter === 'Month') {
    from = new Date(base.getTime());
    from.setMonth(from.getMonth() - 1);
  } else if (filter === 'Quarter') {
    from = new Date(base.getTime());
    from.setMonth(from.getMonth() - 3);
  } else if (filter === 'Year') {
    from = new Date(base.getTime());
    from.setFullYear(from.getFullYear() - 1);
  } else if (filter === 'Custom') {
    if (!customFrom || !customTo) {
      return { error: 'Both from and to dates are required for Custom dateFilter' };
    }
    from = new Date(customFrom);
    to = new Date(customTo);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      return { error: 'Invalid custom from/to date format' };
    }
    if (from > to) {
      return { error: 'Custom from date cannot be after to date' };
    }
  }

  return { from, to };
}

module.exports = {
  VALID_FILTERS,
  getDayBounds,
  getReportDateRange,
};
