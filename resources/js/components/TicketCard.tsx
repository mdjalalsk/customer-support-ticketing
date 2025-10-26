import { Link } from '@inertiajs/react';
import { type Ticket } from '@/types';


interface TicketCardProps {
    ticket: Ticket;
}

const getStatusBadgeClass = (status: string) => {
    switch (status) {
        case 'open':
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'in_progress':
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        case 'closed':
            return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        default:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
        case 'low':
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        case 'medium':
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case 'high':
            return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        default:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

export default function TicketCard({ ticket }: TicketCardProps) {
    return (
        <Link href={`/tickets/${ticket.id}`}>
            <div className="w-[370px] rounded-lg border p-3 shadow-sm hover:shadow-md transition-shadow duration-200 dark:border-sidebar-border/70 dark:bg-gray-800">
                <div className="flex items-center justify-between gap-x-2">
                   <div className='w-3/4'>
                     <h4 className="text-xl font-semibold text-gray-900 dark:text-white">{ticket.title}</h4>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{ticket.description.substring(0, 120)}...</p>
                    <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                        <p>Created By: {ticket.user.name}</p>
                        {ticket.assignedAgent && (
                            <p>Assigned To: {ticket.assignedAgent.name}</p>
                        )}
                    </div>
                   </div>
                    <div className="w-1/4 flex flex-col gap-y-4">
                        <span
                            className={`flex items-center text-center justify-center rounded-[20px] p-2 text-xs font-medium ${getStatusBadgeClass(ticket.status)}`}
                        >
                            {ticket.status.replace(/_/g, ' ')}
                        </span>
                        <span
                            className={`flex items-center rounded-full justify-center p-2 text-xs font-medium ${getPriorityBadgeClass(ticket.priority)}`}
                        >
                            {ticket.priority}
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
