import React, { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';

interface FlashMessageState {
    message: string | null;
    type: 'success' | 'error' | null;
    visible: boolean;
}

interface FlashMessagesProps {
    success?: string | null;
    error?: string | null;
}

export default function FlashMessages() {
    const { flash = {} } = usePage().props as { flash?: { success?: string | null; error?: string | null } };

    const [flashState, setFlashState] = useState<FlashMessageState>({
        message: flash.success || flash.error || null,
        type: flash.success ? 'success' : flash.error ? 'error' : null,
        visible: !!(flash.success || flash.error),
    });

    useEffect(() => {
        // Update flashState when new flash messages arrive from Inertia
        if (flash.success || flash.error) {
            setFlashState({
                message: flash.success || flash.error,
                type: flash.success ? 'success' : 'error',
                visible: true,
            });
        } else if (!flash.success && !flash.error && flashState.visible) {
            // If there are no new flash messages from Inertia, but a message is currently visible,
            // hide it after a delay.
            const timer = setTimeout(() => {
                setFlashState((prevState) => ({ ...prevState, visible: false }));
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [flash.success, flash.error, flashState.visible]);

    if (!flashState.visible || !flashState.message) {
        return null;
    }

    const alertClass = flashState.type === 'success'
        ? 'bg-green-100 border-green-400 text-green-700 dark:bg-green-800 dark:border-green-600 dark:text-green-200'
        : 'bg-red-100 border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200';

    return (
        <div className={`fixed bottom-4 right-4 z-50 rounded-lg border p-4 shadow-lg ${alertClass}`}>
            <div className="flex items-center justify-between">
                <p className="font-bold">{flashState.type === 'success' ? 'Success!' : 'Error!'}</p>
                <button onClick={() => setFlashState({ message: null, type: null, visible: false })} className="ml-4 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                    &times;
                </button>
            </div>
            <p className="mt-2 text-sm">{flashState.message}</p>
        </div>
    );
}
