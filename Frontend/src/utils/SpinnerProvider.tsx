import React, { createContext, useContext, useState } from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';

type SpinnerContextType = {
    showSpinner: () => void;
    hideSpinner: () => void;
};

const SpinnerContext = createContext<SpinnerContextType | null>(null);

export const useSpinner = () => {
    const context = useContext(SpinnerContext);
    if (!context)
        throw new Error('useSpinner must be used within SpinnerProvider');
    return context;
};

export const SpinnerProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [visible, setVisible] = useState(false);

    const showSpinner = () => setVisible(true);
    const hideSpinner = () => setVisible(false);

    return (
        <SpinnerContext.Provider value={{ showSpinner, hideSpinner }}>
            {visible && (
                <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-black opacity-30'>
                    <ProgressSpinner />
                </div>
            )}
            {children}
        </SpinnerContext.Provider>
    );
};
