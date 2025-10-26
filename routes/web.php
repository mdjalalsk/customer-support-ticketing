<?php
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\TicketController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [TicketController::class, 'index'])->name('dashboard');
    Route::post('tickets/store', [TicketController::class, 'store'])->name('tickets.store');
    Route::post('tickets/{ticket}/messages', [TicketController::class, 'storeMessage'])->name('tickets.storeMessage');
    Route::post('tickets/{ticket}/comments', [TicketController::class, 'storeComment'])->name('tickets.storeComment');
    Route::resource('tickets', TicketController::class);
});

require __DIR__.'/settings.php';
