import { describe, it, expect } from 'vitest';
import { filterJobs, sortByNewest, formatPostedDate } from './jobs';
import type { Job } from '../types/job';

function makeJob(slug: string, postedDate: string): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department: 'Technology',
        location: 'Remote',
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('filterJobs', () => {
    const jobs = [
        makeJob('a', '2027-01-01'),
        { ...makeJob('b', '2027-01-02'), location: 'London' },
        { ...makeJob('c', '2027-01-03'), department: 'Finance', location: 'London' },
    ];

    it('filters by department or location independently', () => {
        expect(filterJobs(jobs, { department: 'Technology', location: '' }).map((job) => job.slug))
            .toEqual(['a', 'b']);
        expect(filterJobs(jobs, { department: '', location: 'London' }).map((job) => job.slug))
            .toEqual(['b', 'c']);
    });

    it('requires both selected filters to match', () => {
        expect(filterJobs(jobs, { department: 'Technology', location: 'London' }).map((job) => job.slug))
            .toEqual(['b']);
    });

    it('restores all jobs when filters are cleared without mutating the input', () => {
        filterJobs(jobs, { department: 'Finance', location: '' });
        expect(filterJobs(jobs, { department: '', location: '' })).toEqual(jobs);
        expect(jobs.map((job) => job.slug)).toEqual(['a', 'b', 'c']);
    });

    it('returns no jobs for unmatched filters or an empty list', () => {
        expect(filterJobs(jobs, { department: 'Finance', location: 'Remote' })).toEqual([]);
        expect(filterJobs(jobs, { department: 'Unknown', location: '' })).toEqual([]);
        expect(filterJobs([], { department: '', location: '' })).toEqual([]);
    });
});

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});
