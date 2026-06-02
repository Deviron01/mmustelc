import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  itemType: string;
  itemName?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  itemType,
  itemName,
  onConfirm,
  onCancel
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4"
      id="confirmation-modal-overlay"
    >
      {/* Background backdrop overlay with blur */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity" 
        onClick={onCancel}
        id="confirmation-modal-backdrop"
      />

      {/* Main Dialog Card */}
      <div 
        className="relative bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl max-w-md w-full overflow-hidden transition-all transform animate-fade-in p-6 sm:p-8 space-y-6"
        id="confirmation-modal-card"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Header Section */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-red-50 dark:bg-red-950/20 rounded-2xl flex items-center justify-center text-red-600 flex-shrink-0 shadow-inner">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-[#231F20] dark:text-gray-100 text-lg leading-6">
                {title}
              </h3>
              <p className="text-[10px] text-red-650 dark:text-red-400 font-mono font-bold uppercase tracking-wider mt-0.5">
                Critical Action Required
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition"
            title="Close dialog"
            id="confirmation-modal-close-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Informative message body */}
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-sans">
            {message}
          </p>

          {/* Context indicator for item being deleted */}
          {(itemType || itemName) && (
            <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-100 dark:border-gray-800/70 text-xs flex flex-col space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                <span>RESOURCES PATH AT RISK</span>
                <span className="font-bold text-red-600 uppercase">DELETION</span>
              </div>
              <div className="font-sans">
                <span className="text-gray-450 dark:text-gray-500 font-medium font-mono text-[10px] uppercase bg-gray-200/50 dark:bg-gray-800 px-2 py-0.5 rounded-md mr-1.5">
                  {itemType}
                </span>
                <span className="text-[#231F20] dark:text-gray-200 font-bold font-sans break-all">
                  {itemName || 'Selected Resource'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Action button triggers */}
        <div className="flex flex-col sm:flex-row sm:space-x-3 space-y-2 sm:space-y-0 pt-2">
          <button
            onClick={onCancel}
            type="button"
            className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold text-xs rounded-xl transition cursor-pointer text-center"
            id="confirmation-modal-cancel-btn"
          >
            Go Back, Keep It
          </button>
          
          <button
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            type="button"
            className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center space-x-1.5 shadow-lg shadow-red-200 dark:shadow-none"
            id="confirmation-modal-confirm-btn"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Permanently</span>
          </button>
        </div>
      </div>
    </div>
  );
}
