# Customer Support Ticketing System

This is a web-based customer support ticketing system built with Laravel 12 (backend), React via Inertia.js (frontend), and Tailwind CSS for styling.

## Table of Contents

- [Features](#features)
- [Stack](#stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Roles and Permissions](#roles-and-permissions)
- [Email Notifications](#email-notifications)
- [Real-time Chat](#real-time-chat)

## Features

-   **Authentication & Roles:** Users can register and log in. The system supports multiple roles, including `Admin` and `Customer`. Permissions are managed using the Spatie Laravel Role Permission package.
-   **Admin Management:**
    -   Manage user accounts (create, view, update, delete).
    -   Manage roles and assign them to users.
-   **Ticket Management:**
    -   Customers can create, view, and update their own tickets.
    -   Admins can view, create, update, and delete any ticket.
    -   Admins can assign tickets to agents and update their status.
-   **Real-time Chat:** Private chat per ticket, enabling real-time communication between customers and support agents using Pusher.
-   **Comments:** Users can add comments to tickets.
-   **Role-Based Dashboards:**
    -   Customers see a dashboard displaying their own tickets.
    -   Admins see a dashboard with an overview of all tickets and key statistics.
-   **Responsive UI:** A clean and responsive user interface built with React components and styled using Tailwind CSS, featuring a sidebar and top navigation.
-   **Flash Messages:** Global success/error messages for user feedback.
-   **Email Notifications:** Admins receive email notifications when new tickets are created.

## Stack

-   **Backend:** Laravel 12
-   **Frontend:** React via Inertia.js
-   **Authentication:** Laravel Fortify (token-based authentication) with Spatie Laravel Role Permission package
-   **Database:** MySQL (or SQLite for development, as configured)
-   **Real-time:** Pusher
-   **Styling:** Tailwind CSS

## Installation

To set up the project locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd customer-support-ticketing
    ```

2.  **Install PHP dependencies:**
    ```bash
    composer install
    ```

3.  **Install JavaScript dependencies:**
    ```bash
    npm install
    ```

4.  **Copy and configure environment file:**
    ```bash
    cp .env.example .env
    php artisan key:generate
    ```
    Update the `.env` file with your database and Pusher credentials:
    ```
    DB_CONNECTION=sqlite # Or mysql, etc.
    DB_DATABASE=customer_support
    # ... other database credentials if using MySQL

    BROADCAST_DRIVER=pusher
    PUSHER_APP_ID="YOUR_PUSHER_APP_ID"
    PUSHER_APP_KEY="YOUR_PUSHER_APP_KEY"
    PUSHER_APP_SECRET="YOUR_PUSHER_APP_SECRET"
    PUSHER_APP_CLUSTER="YOUR_PUSHER_APP_CLUSTER"
    ```
    *Note: The project was developed with specific Pusher credentials. Ensure you replace `YOUR_PUSHER_APP_ID`, `YOUR_PUSHER_APP_KEY`, `YOUR_PUSHER_APP_SECRET`, and `YOUR_PUSHER_APP_CLUSTER` with your actual Pusher application credentials if you wish to enable real-time features.*

5.  **Run database migrations and seeders:**
    ```bash
    php artisan migrate:fresh --seed
    ```
    This will create the necessary tables and seed the database with an `Admin` user (`test@example.com` / `password`) and a `Customer` user (`customer@example.com` / `password`).

6.  **Start the development server:**
    ```bash
    npm run dev
    php artisan serve
    ```

    Open your browser and navigate to the URL provided by `php artisan serve` (usually `http://127.0.0.1:8000`).

## Configuration

-   **Pusher:** Ensure your `.env` file has the correct Pusher credentials. The `BroadcastServiceProvider` is registered in `bootstrap/providers.php`.
-   **Policies:** The `TicketPolicy` is defined in `app/Policies/TicketPolicy.php` and registered in `app/Providers/AuthServiceProvider.php`.
-   **Vite Aliases:** Frontend aliases (e.g., `@/`) are configured in `vite.config.ts`.

## Usage

-   **Login:** Use `test@example.com` (password: `password`) for Admin access or `customer@example.com` (password: `password`) for Customer access.
-   **Dashboard:** View tickets relevant to your role.
-   **Tickets:** Navigate to the `/tickets` route to see a list of tickets. You can create new tickets from this page.
-   **Ticket Detail:** Click on a ticket to view its details, comments, and real-time chat.

## Roles and Permissions

-   **Admin:**
    -   Manage user accounts (create, view, update, delete).
    -   Manage roles and assign them to users.
    -   Manage (view, create, update, delete) all tickets.
    -   Assign tickets to agents.
    -   Update ticket status.
-   **Customer:**
    -   View and create their own tickets.
    -   Update their own tickets (if not closed).

## Email Notifications

-   When a new ticket is created, both **Admins** and the **Customer** who created the ticket receive email notifications. These emails are sent in the background using Laravel's queue system for improved performance. The `NewTicketNotification` Mailable is dispatched from `TicketController@store`.

## Real-time Chat

-   The chat functionality on the ticket detail page uses Pusher. New messages are broadcast via the `TicketMessageSent` event on a private channel (`ticket.{id}`).
-   Frontend (`resources/js/pages/tickets/Show.tsx`) subscribes to this channel to display new messages in real-time.

