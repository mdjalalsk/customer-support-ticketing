<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Inertia\Inertia;
use App\Models\Ticket;
use Illuminate\Support\Facades\Auth;
use App\Events\TicketMessageSent;
use App\Models\TicketMessage;
use App\Models\TicketComment;
use App\Mail\NewTicketNotification;
use Illuminate\Support\Facades\Mail;
use App\Models\User;

class TicketController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        $user = Auth::user();
        $tickets = collect(); // Initialize as an empty collection
        $isAdmin = false;

        if ($user->hasRole('Admin')) {
            $tickets = Ticket::with(['user', 'assignedAgent'])->latest()->get();
            $isAdmin = true;
        } elseif ($user->hasRole('Customer')) {
            $tickets = Ticket::where('user_id', $user->id)->with(['user', 'assignedAgent'])->latest()->get();
        }

        $component = $request->route()->getName() === 'dashboard' ? 'dashboard' : 'tickets/Index';

        return Inertia::render($component, [
            'tickets' => $tickets,
            'isAdmin' => $isAdmin,
            'auth' => [
                'user' => $user->only('id', 'name', 'email', 'roles'),
            ],
        ]);
    }

    public function create()
    {
        $user = Auth::user();
        $isAdmin = $user->hasRole('Admin');
        $assignableUsers = User::role(['Admin', 'Support'])->get(['id', 'name']);

        return Inertia::render('tickets/Create', [
            'isAdmin' => $isAdmin,
            'assignableUsers' => $assignableUsers,
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $isAdmin = $user->hasRole('Admin');

        $rules = [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'required|in:low,medium,high',
        ];

        if ($isAdmin) {
            $rules['status'] = 'required|in:open,in_progress,closed';
            $rules['assigned_to'] = 'nullable|exists:users,id';
        }

        $validated = $request->validate($rules);

        $ticketData = [
            'title' => $validated['title'],
            'description' => $validated['description'],
            'priority' => $validated['priority'],
            'status' => $validated['status'] ?? 'open',
            'assigned_to' => $validated['assigned_to'] ?? null,
        ];

        // Automatically set status to 'in_progress' if assigned and currently 'open' (only if admin provided assigned_to)
        if ($isAdmin && isset($ticketData['assigned_to']) && !is_null($ticketData['assigned_to']) && ($ticketData['status'] === 'open' || !isset($validated['status']))) {
            $ticketData['status'] = 'in_progress';
        }

        $ticket = $user->tickets()->create($ticketData);

        // Send notification to Admins
        $admins = User::role('Admin')->get()->pluck('email');

        Mail::to($admins)->send(new NewTicketNotification($ticket->load('user')));

        // Send notification to the customer who created the ticket
        Mail::to(Auth::user()->email)->later(60, new NewTicketNotification($ticket->load('user')));

        // Send notification to the assigned agent if assigned_to is set by admin
        if ($isAdmin && isset($ticketData['assigned_to']) && !is_null($ticketData['assigned_to'])) {
            $assignedAgent = User::find($ticketData['assigned_to']);
            if ($assignedAgent) {
                Mail::to($assignedAgent->email)->send(new NewTicketNotification($ticket->load('user')));
            }
        }

        return redirect()->route('dashboard')->with('success', 'Ticket created successfully!');
    }

    public function show(Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $user = Auth::user();
        $isAdmin = $user->hasRole('Admin');

        return Inertia::render('tickets/Show', [
            'ticket' => $ticket->load(['user', 'assignedAgent', 'messages.user', 'comments.user']),
            'isAdmin' => $isAdmin,
            'auth' => [
                'user' => $user->only('id', 'name', 'email', 'roles'),
            ],
        ]);
    }

    public function edit(Ticket $ticket)
    {
        $this->authorize('update', $ticket);

        $user = Auth::user();
        $isAdmin = $user->hasRole('Admin');

        return Inertia::render('tickets/Edit', [
            'ticket' => $ticket->load(['user']),
            'isAdmin' => $isAdmin,
            'auth' => [
                'user' => $user->only('id', 'name', 'email', 'roles'),
            ],
            'assignableUsers' => User::role(['Admin', 'Support'])->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Ticket $ticket)
    {
        $this->authorize('update', $ticket);

        $user = Auth::user();
        $isAdmin = $user->hasRole('Admin');

        $rules = [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'required|in:low,medium,high',
        ];

        if ($isAdmin) {
            $rules['status'] = 'required|in:open,in_progress,closed';
            $rules['assigned_to'] = 'nullable|exists:users,id';
        }

        $validated = $request->validate($rules);

        // Automatically set status to 'in_progress' if assigned and currently 'open'
        // This logic is applied only if the fields were actually present in the request (i.e., submitted by an admin)
        if ($isAdmin && isset($validated['assigned_to']) && !is_null($validated['assigned_to']) && $ticket->status === 'open') {
            $validated['status'] = 'in_progress';
        }

        $ticket->update($validated);

        // Send notification to the assigned agent if assigned_to is changed
        // This notification should only be sent if the change was made by an admin
        if ($isAdmin && isset($validated['assigned_to']) && !is_null($validated['assigned_to']) && $ticket->wasChanged('assigned_to')) {
            $assignedAgent = User::find($validated['assigned_to']);
            
            \Log::info('Attempting to send assignment email. Assigned Agent ID: ' . $validated['assigned_to']);
            
            if ($assignedAgent) {
                \Log::info('Assigned agent found. Email: ' . $assignedAgent->email);
                Mail::to($assignedAgent->email)->send(new NewTicketNotification($ticket->load('user')));
                \Log::info('Assignment email sent successfully!');
            } else {
                \Log::warning('Assigned agent not found for ID: ' . $validated['assigned_to']);
            }
        } else if ($isAdmin) {
            \Log::info('Assignment email condition not met. Assigned to changed: ' . ($ticket->wasChanged('assigned_to') ? 'yes' : 'no'));
        }

        return redirect()->route('dashboard')->with('success', 'Ticket updated successfully!');
    }

    public function storeMessage(Request $request, Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $validated = $request->validate([
            'message' => 'required|string',
        ]);

        $message = $ticket->messages()->create([
            'user_id' => Auth::id(),
            'message' => $validated['message'],
        ]);

        TicketMessageSent::dispatch($message);

        return back();
    }

    public function storeComment(Request $request, Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $validated = $request->validate([
            'comment' => 'required|string',
        ]);

        $ticket->comments()->create([
            'user_id' => Auth::id(),
            'comment' => $validated['comment'],
        ]);

        return back();
    }

    public function destroy(Ticket $ticket)
    {
        $this->authorize('delete', $ticket);

        $ticket->delete();

        return redirect()->route('dashboard')->with('success', 'Ticket deleted successfully!');
    }
}
