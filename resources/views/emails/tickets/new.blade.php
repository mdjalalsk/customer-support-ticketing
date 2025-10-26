<x-mail::message>
# New Ticket Created: {{ $ticket->title }}

A new ticket has been created with the following details:

**Ticket ID:** {{ $ticket->id }}
**Title:** {{ $ticket->title }}
**Description:** {{ $ticket->description }}
**Priority:** {{ $ticket->priority }}
**Status:** {{ $ticket->status }}
**Created By:** {{ $ticket->user->name }}

<x-mail::button :url="route('tickets.show', $ticket->id)">
View Ticket
</x-mail::button>

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
