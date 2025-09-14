import { useState, useEffect, useCallback } from 'react';
import { getJobRuns, type JobRun } from '../api/job-runs';
import { Spinner } from "../components/Spinner/Spinner";


const StatusBadge = ({ status }: { status: 'success' | 'failure' }) => {
    const baseClasses = 'px-3 py-1 text-xs font-semibold rounded-full inline-block';
    const statusClasses = {
        success: 'bg-green-100 text-green-800',
        failure: 'bg-red-100 text-red-800'
    };
    return (
        <span className={`${baseClasses} ${statusClasses[status]}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};


const JobRunRow = ({ jobRun }: { jobRun: JobRun }) => {
    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleString(undefined, {
            dateStyle: 'short',
            timeStyle: 'medium'
        });
    };

    return (
        <div className="border-b border-slate-300 hover:bg-slate-50 p-2 md:grid md:grid-cols-10 md:gap-4 items-center">
            <div className="md:col-span-3">
                <div className="md:hidden font-semibold text-slate-600 text-sm mb-1">Job Name</div>
                <div className="font-mono text-slate-500 text-sm">{jobRun.job_name}</div>
            </div>
            <div className="md:col-span-1 mt-2 md:mt-0">
                <div className="md:hidden font-semibold text-slate-600 text-sm mb-1">Status</div>
                <StatusBadge status={jobRun.status} />
            </div>
            <div className="md:col-span-4 mt-2 md:mt-0">
                <div className="md:hidden font-semibold text-slate-600 text-sm mb-1">Details</div>
                <div className="text-slate-600 text-sm truncate" title={jobRun.details || ''}>
                    {jobRun.details || <span className="text-slate-400">-</span>}
                </div>
            </div>
            <div className="md:col-span-2 mt-2 md:mt-0 md:text-right">
                <div className="md:hidden font-semibold text-slate-600 text-sm mb-1">Completed At</div>
                <div className="font-mono text-slate-500 text-sm whitespace-nowrap">{formatTime(jobRun.completed_at)}</div>
            </div>
        </div>
    );
};

const PaginationControls = ({ currentPage, totalPages, onPageChange }: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}) => {
    if (totalPages <= 1) return null;

    return (
        <div className="flex justify-between items-center p-4 bg-slate-50 border-t">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white border border-slate-300 rounded-md text-slate-700 font-semibold hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
                Previous
            </button>
            <span className="text-slate-600 font-medium">
                Page {currentPage} of {totalPages}
            </span>
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white border border-slate-300 rounded-md text-slate-700 font-semibold hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
                Next
            </button>
        </div>
    );
};


const PAGE_SIZE = 25;

export default function JobRunsLogViewer() {
    const [jobRuns, setJobRuns] = useState<JobRun[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalRuns, setTotalRuns] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const totalPages = Math.ceil(totalRuns / PAGE_SIZE);

    const fetchJobRuns = useCallback(async (page: number) => {
        try {
            setIsLoading(true);
            const data = await getJobRuns(page, PAGE_SIZE);
            setJobRuns(data.jobRuns);
            setTotalRuns(data.total);
        } catch (err) {
            console.error("Failed to fetch job runs", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchJobRuns(currentPage);
    }, [currentPage, fetchJobRuns]);


    return (
        <div className="bg-slate-50 min-h-screen font-sans">
            <div className="container mx-auto p-4 md:p-8">
                <header className="flex justify-between items-center mb-6 border-b border-slate-200 pb-4">
                    <div>
                        <h1 className="text-4xl font-bold text-slate-800">Job Run History</h1>
                        <p className="text-slate-500">A log of all background data fetching jobs.</p>
                    </div>
                    <button
                        onClick={() => fetchJobRuns(currentPage)}
                        disabled={isLoading}
                        className="bg-blue-500 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-600 transition disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
                        Refresh
                    </button>
                </header>

                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    {isLoading && jobRuns.length === 0 ? (
                        <Spinner />
                    ) : (
                        <>
                            <div>
                                <div className="hidden md:grid md:grid-cols-10 md:gap-4 p-4 bg-slate-100 text-sm font-semibold text-slate-600 border-b border-slate-200">
                                    <div className="col-span-3">Job Name</div>
                                    <div className="col-span-1">Status</div>
                                    <div className="col-span-4">Details</div>
                                    <div className="col-span-2 text-right">Completed At</div>
                                </div>
                                <div>
                                    {jobRuns.length > 0 ? (
                                        jobRuns.map(run => <JobRunRow key={run.id} jobRun={run} />)
                                    ) : (
                                        <div className="text-center p-8 text-slate-500">
                                            No job run history found.
                                        </div>
                                    )}
                                </div>
                            </div>
                            <PaginationControls
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
