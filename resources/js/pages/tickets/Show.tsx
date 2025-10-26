import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Ticket, type TicketMessage, type TicketComment, type User } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { type PageProps } from '@inertiajs/core';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

interface ShowTicketProps extends PageProps {
    ticket: Ticket & { messages: TicketMessage[]; comments: TicketComment[] };
    isAdmin: boolean;
    auth: {
        user: User;
    };
}

export default function Show() {
    const { ticket, isAdmin, auth } = usePage<ShowTicketProps>().props;
    const [messages, setMessages] = useState<TicketMessage[]>(ticket.messages);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Tickets',
            href: '#',
        },
        {
            title: ticket.title,
            href: `/tickets/${ticket.id}`,
        },
    ];

    const messageForm = useForm({
        message: '',
    });

    const commentForm = useForm({
        comment: '',
    });

    const handleMessageSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        messageForm.post(`/tickets/${ticket.id}/messages`, {
            onSuccess: () => {
                messageForm.reset();
            },
        });
    };

    const handleCommentSubmit: FormEventHandler = (e) => {
        e.preventDefault();
            commentForm.post(`/tickets/${ticket.id}/comments`, {
            onSuccess: () => {
                commentForm.reset();
            },
        });
    };

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }

        // Listen for new messages via Pusher
        window.Echo.private(`tickets.${ticket.id}`).listen('TicketMessageSent', (e: { ticketMessage: TicketMessage }) => {
            setMessages(prevMessages => [...prevMessages, e.ticketMessage]);
            if (e.ticketMessage.user_id !== auth.user.id) {
                const audio = new Audio('/sound/notification.mp3');
                audio.play().catch(error => console.error("Error playing sound:", error));
            }
        });

    }, [ticket.id, auth.user.id]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Ticket: ${ticket.title}`} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold leading-tight">Ticket: {ticket.title}</h2>
                    <div className="flex space-x-2">
                        {auth.user.id === ticket.user_id || isAdmin ? (
                            <Link
                                href={`/tickets/${ticket.id}/edit`}
                                className="inline-flex items-center rounded-md bg-yellow-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2"
                            >
                                Edit Ticket
                            </Link>
                        ) : null}
                        {isAdmin && (
                            <button
                                onClick={() => {
                                    if (confirm('Are you sure you want to delete this ticket?')) {
                                        // Handle delete logic here
                                        // Inertia.delete(ticketsRoute('destroy', { ticket: ticket.id }).url);
                                        alert('Delete functionality not yet implemented.');
                                    }
                                }}
                                className="inline-flex items-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                            >
                                Delete Ticket
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <div className="md:col-span-2">
                        <div className="rounded-lg border p-4 shadow-sm dark:border-sidebar-border/70 dark:bg-gray-800">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Details</h3>
                            <p className="mt-2 text-gray-700 dark:text-gray-300">{ticket.description}</p>
                            <div className="mt-4 flex flex-col space-y-1 text-sm text-gray-600 dark:text-gray-400">
                                <p><strong>Status:</strong> {ticket.status}</p>
                                <p><strong>Priority:</strong> {ticket.priority}</p>
                                <p><strong>Created By:</strong> {ticket.user.name}</p>
                                {ticket.assignedAgent && (
                                    <p><strong>Assigned To:</strong> {ticket.assignedAgent.name}</p>
                                )}
                                <p><strong>Created At:</strong> {new Date(ticket.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>

                        <div className="mt-4 rounded-lg border p-4 shadow-sm dark:border-sidebar-border/70 dark:bg-gray-800">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Comments</h3>
                            <div className="mt-4 space-y-4">
                                {ticket.comments.length > 0 ? (
                                    ticket.comments.map((comment) => (
                                        <div key={comment.id} className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700">
                                            <p className="text-sm font-medium text-gray-800 dark:text-white">{comment.user.name} <span className="text-gray-500 dark:text-gray-400 text-xs">{new Date(comment.created_at).toLocaleString()}</span></p>
                                            <p className="mt-1 text-gray-700 dark:text-gray-300">{comment.comment}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-600 dark:text-gray-400">No comments yet.</p>
                                )}
                            </div>
                            <form onSubmit={handleCommentSubmit} className="mt-4 flex space-x-2">
                                <textarea
                                    value={commentForm.data.comment}
                                    onChange={(e) => commentForm.setData('comment', e.target.value)}
                                    placeholder="Add a comment..."
                                    className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                    rows={1}
                                />
                                <button
                                    type="submit"
                                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                                    disabled={commentForm.processing || commentForm.data.comment.trim() === ''}
                                >
                                    Comment
                                </button>
                            </form>
                            {commentForm.errors.comment && <div className="text-sm text-red-600 mt-2">{commentForm.errors.comment}</div>}
                        </div>
                    </div>

                    <div className="md:col-span-1">
                        <div className="rounded-lg border p-4 shadow-sm dark:border-sidebar-border/70 dark:bg-gray-800">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Chat</h3>
                            <div className="mt-4 h-96 overflow-y-auto border p-3 rounded-md bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                                <div className="space-y-3">
                                    {messages.length > 0 ? (
                                        messages.map((msg) => (
                                            <div key={msg.id} className={`flex ${msg.user_id === auth.user.id ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`flex flex-col max-w-[70%] ${msg.user_id === auth.user.id ? 'items-end' : 'items-start'}`}>
                                                    <span className={`${msg.user_id === auth.user.id ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'} inline-block rounded-xl px-4 py-2 text-sm shadow-md`}>
                                                        <strong className="block text-xs font-semibold">{msg.user.name}:</strong>
                                                        {msg.message}
                                                    </span>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-600 dark:text-gray-400">No messages yet.</p>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>
                            </div>
                            <form onSubmit={handleMessageSubmit} className="mt-4 flex space-x-2">
                                <input
                                    type="text"
                                    value={messageForm.data.message}
                                    onChange={(e) => messageForm.setData('message', e.target.value)}
                                    placeholder="Type your message..."
                                    className="flex-1 rounded-md border-blue-400 shadow-sm focus:border-blue-950 focus:ring focus:ring-blue-200 focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                                />
                                <button
                                    type="submit"
                                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                                    disabled={messageForm.processing || messageForm.data.message.trim() === ''}
                                >
                                    Send
                                </button>
                            </form>
                            {messageForm.errors.message && <div className="text-sm text-red-600 mt-2">{messageForm.errors.message}</div>}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
