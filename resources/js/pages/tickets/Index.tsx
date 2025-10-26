import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Ticket, type User } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { type PageProps } from '@inertiajs/core';
import TicketCard from '@/components/TicketCard';

interface TicketsIndexProps extends PageProps {
    tickets: Ticket[];
    isAdmin: boolean;
    auth: {
        user: User;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tickets',
        href: '/tickets',
    },
];

export default function Index() {
    const { tickets, isAdmin } = usePage<TicketsIndexProps>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tickets" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold leading-tight">
                        {isAdmin ? 'All Tickets' : 'My Tickets'}
                    </h2>
                    <Link
                        href="/tickets/create"
                        className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Create Ticket
                    </Link>
                </div>

                <div className="relative min-h-screen flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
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
