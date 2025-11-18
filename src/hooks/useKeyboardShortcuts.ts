import { useEffect } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  callback: () => void;
  description: string;
}

export const useKeyboardShortcuts = (shortcuts: KeyboardShortcut[], enabled: boolean = true) => {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
        const altMatch = shortcut.alt ? event.altKey : !event.altKey;

        if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
          event.preventDefault();
          shortcut.callback();
          break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts, enabled]);
};

// Common shortcuts
export const createCommonShortcuts = (handlers: {
  undo?: () => void;
  redo?: () => void;
  delete?: () => void;
  save?: () => void;
  copy?: () => void;
  paste?: () => void;
  selectAll?: () => void;
  escape?: () => void;
}): KeyboardShortcut[] => {
  const shortcuts: KeyboardShortcut[] = [];

  if (handlers.undo) {
    shortcuts.push({
      key: 'z',
      ctrl: true,
      callback: handlers.undo,
      description: 'Undo last action',
    });
  }

  if (handlers.redo) {
    shortcuts.push({
      key: 'y',
      ctrl: true,
      callback: handlers.redo,
      description: 'Redo last undone action',
    });
    // Also support Ctrl+Shift+Z for redo
    shortcuts.push({
      key: 'z',
      ctrl: true,
      shift: true,
      callback: handlers.redo,
      description: 'Redo last undone action',
    });
  }

  if (handlers.delete) {
    shortcuts.push({
      key: 'Delete',
      callback: handlers.delete,
      description: 'Delete selected item',
    });
    shortcuts.push({
      key: 'Backspace',
      callback: handlers.delete,
      description: 'Delete selected item',
    });
  }

  if (handlers.save) {
    shortcuts.push({
      key: 's',
      ctrl: true,
      callback: handlers.save,
      description: 'Save changes',
    });
  }

  if (handlers.copy) {
    shortcuts.push({
      key: 'c',
      ctrl: true,
      callback: handlers.copy,
      description: 'Copy selected item',
    });
  }

  if (handlers.paste) {
    shortcuts.push({
      key: 'v',
      ctrl: true,
      callback: handlers.paste,
      description: 'Paste copied item',
    });
  }

  if (handlers.selectAll) {
    shortcuts.push({
      key: 'a',
      ctrl: true,
      callback: handlers.selectAll,
      description: 'Select all items',
    });
  }

  if (handlers.escape) {
    shortcuts.push({
      key: 'Escape',
      callback: handlers.escape,
      description: 'Cancel current action',
    });
  }

  return shortcuts;
};
