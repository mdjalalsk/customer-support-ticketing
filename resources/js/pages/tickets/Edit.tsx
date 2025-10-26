import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Ticket, type User } from '@/types';
import { Head, useForm, usePage,router } from '@inertiajs/react';
import { type PageProps } from '@inertiajs/core';
import { FormEventHandler } from 'react';

interface EditTicketProps extends PageProps {
    ticket: Ticket;
    isAdmin: boolean;
    auth: {
        user: User;
    };
    assignableUsers: User[];
}

export default function Edit() {
    const { ticket, isAdmin, assignableUsers } = usePage<EditTicketProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Tickets',       
            href:'/tickets',
        },
        {
            title: ticket.title,
            href: `/tickets/${ticket.id}`,
        },
        {
            title: 'Edit',
            href: `/tickets/${ticket.id}/edit`,
        },
    ];

    const { data, setData, put, processing, errors } = useForm({
        title: ticket.title || '',
        description: ticket.description || '',
        priority: ticket.priority || 'low',
        status: ticket.status || 'open',
        assigned_to: ticket.assigned_to || '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(`/tickets/${ticket.id}`, {
            onSuccess: () => {
                router.visit(`/tickets/${ticket.id}`);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Ticket - ${ticket.title}`} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <h2 className="text-2xl font-semibold leading-tight">Edit Ticket: {ticket.title}</h2>
                <div className="relative min-h-screen flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 p-4 md:min-h-min dark:border-sidebar-border">
                    <form onSubmit={submit} className="space-y-6">
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Title
                            </label>
                            <input
                                id="title"
                                type="text"
                                name="title"
                                value={data.title}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                onChange={(e) => setData('title', e.target.value)}
                                required
                            />
                            {errors.title && <div className="text-sm text-red-600">{errors.title}</div>}
                        </div>

                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Description
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                value={data.description}
                                rows={5}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                onChange={(e) => setData('description', e.target.value)}
                                required
                            ></textarea>
                            {errors.description && <div className="text-sm text-red-600">{errors.description}</div>}
                        </div>

                        <div>
                            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Priority
                            </label>
                            <select
                                id="priority"
                                name="priority"
                                value={data.priority}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                onChange={(e) => setData('priority', e.target.value)}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                            {errors.priority && <div className="text-sm text-red-600">{errors.priority}</div>}
                        </div>

                        {isAdmin && (
                            <div>
                                <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Status
                                </label>
                                <select
                                    id="status"
                                    name="status"
                                    value={data.status}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                    onChange={(e) => setData('status', e.target.value)}
                                >
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="closed">Closed</option>
                                </select>
                                {errors.status && <div className="text-sm text-red-600">{errors.status}</div>}
                            </div>
                        )}

                        {isAdmin && (
                            <div>
                                <label htmlFor="assigned_to" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Assigned To
                                </label>
                                <select
                                    id="assigned_to"
                                    name="assigned_to"
                                    value={data.assigned_to || ''}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                    onChange={(e) => setData('assigned_to', e.target.value === '' ? null : Number(e.target.value))}
                                >
                                    <option value="">Unassigned</option>
                                    {assignableUsers.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.assigned_to && <div className="text-sm text-red-600">{errors.assigned_to}</div>}
                            </div>
                        )}

                        <div className="flex items-center justify-end">
                            <button
                                type="submit"
                                className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                                disabled={processing}
                            >
                                Update Ticket
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
