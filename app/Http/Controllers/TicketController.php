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
        return Inertia::render('tickets/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'required|in:low,medium,high',
        ]);

        $ticket = Auth::user()->tickets()->create([
            'title' => $request->title,
            'description' => $request->description,
            'priority' => $request->priority,
            'status' => 'open',
        ]);

        // Send notification to Admins
        $admins = User::role('Admin')->get()->pluck('email');

        Mail::to($admins)->send(new NewTicketNotification($ticket->load('user')));

        // Send notification to the customer who created the ticket
        Mail::to(Auth::user()->email)->later(60, new NewTicketNotification($ticket->load('user')));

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
        ]);
    }

    public function update(Request $request, Ticket $ticket)
    {
        $this->authorize('update', $ticket);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'required|in:low,medium,high',
            'status' => 'required|in:open,in_progress,closed',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $ticket->update($validated);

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
}
