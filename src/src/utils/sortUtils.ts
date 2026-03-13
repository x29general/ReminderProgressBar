import type { Period, SortOrder } from '../types';

export function sortPeriods(periods: Period[], sortOrder: SortOrder): Period[] {
  return [...periods].sort((a, b) => {
    switch (sortOrder) {
      case 'endDateAsc':
        return a.endDate.localeCompare(b.endDate);
      case 'endDateDesc':
        return b.endDate.localeCompare(a.endDate);
      case 'startDateAsc':
        return a.startDate.localeCompare(b.startDate);
      case 'startDateDesc':
        return b.startDate.localeCompare(a.startDate);
      case 'createdAtDesc':
        return b.createdAt.localeCompare(a.createdAt);
      default:
        return 0;
    }
  });
}
