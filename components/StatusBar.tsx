
import React from 'react';
import { Circle, Loader2, CheckCircle2, AlertCircle, Activity, PlayCircle } from 'lucide-react';
import { Job, JobStatus } from '../types';

interface StatusBarProps {
    stats: {
        waiting: number;
        running: number;
        finished: number;
        failed: number;
    };
    runningJob?: Job;
    runningPersonName?: string | null;
    runningJobFilename?: string | null;
    onRunQueue: () => void;
    onClearStatus?: (status: JobStatus) => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({ stats, runningJob, runningPersonName, runningJobFilename, onRunQueue, onClearStatus }) => {
    return (
        <div className="h-8 bg-gray-950 border-t border-gray-800 flex items-center justify-between px-3 text-[10px] select-none z-50">
            <div className="flex items-center gap-4">
                <div 
                    className="flex items-center gap-1.5 text-yellow-500 cursor-pointer hover:bg-gray-900 px-2 py-0.5 rounded transition-colors" 
                    title="Waiting Jobs (Click to Clear All)"
                    onClick={() => onClearStatus && stats.waiting > 0 && onClearStatus(JobStatus.WAITING)}
                >
                    <Circle className="w-2 h-2 fill-current" /> <span className="font-mono font-bold">{stats.waiting}</span> Waiting
                </div>
                <div 
                    className="flex items-center gap-1.5 text-blue-400 cursor-pointer hover:bg-gray-900 px-2 py-0.5 rounded transition-colors" 
                    title="Running Jobs (Click to Clear All)"
                    onClick={() => onClearStatus && stats.running > 0 && onClearStatus(JobStatus.RUNNING)}
                >
                    <Loader2 className="w-2 h-2 animate-spin" /> <span className="font-mono font-bold">{stats.running}</span> Running
                </div>
                <div 
                    className="flex items-center gap-1.5 text-green-500 cursor-pointer hover:bg-gray-900 px-2 py-0.5 rounded transition-colors" 
                    title="Finished Jobs (Click to Clear All)"
                    onClick={() => onClearStatus && stats.finished > 0 && onClearStatus(JobStatus.FINISHED)}
                >
                    <CheckCircle2 className="w-2 h-2" /> <span className="font-mono font-bold">{stats.finished}</span> Done
                </div>
                <div 
                    className="flex items-center gap-1.5 text-red-500 cursor-pointer hover:bg-gray-900 px-2 py-0.5 rounded transition-colors" 
                    title="Failed Jobs (Click to Clear All)"
                    onClick={() => onClearStatus && stats.failed > 0 && onClearStatus(JobStatus.FAILED)}
                >
                    <AlertCircle className="w-2 h-2" /> <span className="font-mono font-bold">{stats.failed}</span> Failed
                </div>
                
                <div className="h-4 w-px bg-gray-800 mx-2" />
                
                <div className="flex items-center gap-2 text-gray-400">
                    {runningJob ? (
                        <>
                            <Activity className="w-3 h-3 text-violet-500 animate-pulse" />
                            <span>
                                Processing: <span className="text-gray-200 font-bold">{runningJob.name || runningJob.type}</span>
                                {runningJobFilename && <span className="text-gray-400 ml-1">on <span className="text-gray-300 font-bold">{runningJobFilename}</span></span>}
                                {runningPersonName && <span className="text-gray-500 ml-1">({runningPersonName})</span>}
                            </span>
                        </>
                    ) : (
                        <span className="text-gray-600 italic">System Idle</span>
                    )}
                </div>
            </div>

            <button 
                onClick={onRunQueue}
                disabled={stats.waiting === 0}
                className={`flex items-center gap-2 px-3 py-0.5 rounded transition-colors ${
                    stats.waiting > 0 && stats.running === 0 
                    ? 'bg-blue-600 hover:bg-blue-500 text-white animate-pulse' 
                    : 'bg-gray-800 text-gray-500 hover:bg-gray-700 hover:text-gray-300'
                }`}
                title="Force Run Queue"
            >
                <PlayCircle className="w-3 h-3" /> Run Queue
            </button>
        </div>
    );
};