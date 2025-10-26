import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem, type User } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { type PageProps } from '@inertiajs/core';
import { type Ticket } from '@/types';
import TicketCard from '@/components/TicketCard';

interface DashboardProps extends PageProps {
    tickets: Ticket[];
    isAdmin: boolean;
    auth: {
        user: User;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    const { tickets, isAdmin, auth } = usePage<DashboardProps>().props;

    const openTickets = tickets.filter(ticket => ticket.status === 'open').length;
    const assignedTickets = tickets.filter(ticket => ticket.assigned_to === auth.user.id && ticket.status !== 'closed').length; // Assuming assigned_to is user_id
    const closedTickets = tickets.filter(ticket => ticket.status === 'closed').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <h2 className="text-2xl font-semibold leading-tight">
                    {isAdmin ? 'Admin Dashboard' : 'Customer Dashboard'}
                </h2>

                {isAdmin && (
                    <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                        <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                            <h3 className="text-lg font-medium">Open Tickets</h3>
                            <p className="text-3xl font-bold">{openTickets}</p>
                        </div>
                        <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                            <h3 className="text-lg font-medium">Assigned Tickets</h3>
                            <p className="text-3xl font-bold">{assignedTickets}</p>
                        </div>
                        <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                            <h3 className="text-lg font-medium">Closed Tickets</h3>
                            <p className="text-3xl font-bold">{closedTickets}</p>
                        </div>
                    </div>
                )}

                <div className="relative min-h-screen flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <h3 className="text-lg font-medium">{isAdmin ? 'All Tickets' : 'My Tickets'}</h3>
                    <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {tickets.length > 0 ? (
                            tickets.map((ticket) => (
                                <TicketCard key={ticket.id} ticket={ticket} />
                            ))
                        ) : (
                            <p>No tickets found.</p>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
