// ===== UTILITÁRIOS DE ACESSIBILIDADE =====
// Seguindo @/regras: tipagem robusta, acessibilidade, padrões WCAG
// Funções auxiliares para melhorar a experiência de usuários com deficiências

export interface AccessibilityConfig {
  enableHighContrast?: boolean;
  enableReducedMotion?: boolean;
  enableFocusVisible?: boolean;
  enableScreenReaderSupport?: boolean;
}

export interface AriaAttributes {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-expanded'?: boolean;
  'aria-hidden'?: boolean;
  'aria-live'?: 'polite' | 'assertive' | 'off';
  'aria-atomic'?: boolean;
  'aria-busy'?: boolean;
  'aria-disabled'?: boolean;
  'aria-invalid'?: boolean;
  'aria-required'?: boolean;
  'aria-selected'?: boolean;
  'aria-checked'?: boolean;
  'aria-pressed'?: boolean;
  'aria-current'?: boolean | 'page' | 'step' | 'location' | 'date' | 'time';
  'aria-haspopup'?: boolean | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog';
  'aria-controls'?: string;
  'aria-owns'?: string;
  'aria-activedescendant'?: string;
  role?: string;
  tabIndex?: number;
}

/**
 * Gera ID único para elementos de acessibilidade
 */
export const generateA11yId = (prefix: string): string => {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Verifica se o usuário prefere movimento reduzido
 */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Verifica se o usuário prefere alto contraste
 */
export const prefersHighContrast = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-contrast: high)').matches;
};

/**
 * Verifica se o usuário prefere esquema de cores escuro
 */
export const prefersDarkMode = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

/**
 * Cria atributos ARIA para elementos interativos
 */
export const createInteractiveAriaProps = (
  label: string,
  options: {
    expanded?: boolean;
    disabled?: boolean;
    selected?: boolean;
    pressed?: boolean;
    current?: boolean | 'page' | 'step' | 'location' | 'date' | 'time';
    controls?: string;
    describedBy?: string;
  } = {}
): AriaAttributes => {
  const ariaProps: AriaAttributes = {
    'aria-label': label,
  };

  if (options.expanded !== undefined) {
    ariaProps['aria-expanded'] = options.expanded;
  }

  if (options.disabled) {
    ariaProps['aria-disabled'] = true;
    ariaProps.tabIndex = -1;
  }

  if (options.selected !== undefined) {
    ariaProps['aria-selected'] = options.selected;
  }

  if (options.pressed !== undefined) {
    ariaProps['aria-pressed'] = options.pressed;
  }

  if (options.current !== undefined) {
    ariaProps['aria-current'] = options.current;
  }

  if (options.controls) {
    ariaProps['aria-controls'] = options.controls;
  }

  if (options.describedBy) {
    ariaProps['aria-describedby'] = options.describedBy;
  }

  return ariaProps;
};

/**
 * Cria atributos ARIA para formulários
 */
export const createFormAriaProps = (
  fieldName: string,
  options: {
    required?: boolean;
    invalid?: boolean;
    errorId?: string;
    helpId?: string;
    label?: string;
  } = {}
): AriaAttributes => {
  const ariaProps: AriaAttributes = {};

  if (options.label) {
    ariaProps['aria-label'] = options.label;
  }

  if (options.required) {
    ariaProps['aria-required'] = true;
  }

  if (options.invalid) {
    ariaProps['aria-invalid'] = true;
  }

  if (options.errorId) {
    ariaProps['aria-describedby'] = ariaProps['aria-describedby'] 
      ? `${ariaProps['aria-describedby']} ${options.errorId}`
      : options.errorId;
  }

  if (options.helpId) {
    ariaProps['aria-describedby'] = ariaProps['aria-describedby']
      ? `${ariaProps['aria-describedby']} ${options.helpId}`
      : options.helpId;
  }

  return ariaProps;
};

/**
 * Cria atributos ARIA para regiões de live announcements
 */
export const createLiveRegionProps = (
  politeness: 'polite' | 'assertive' = 'polite',
  atomic: boolean = false
): AriaAttributes => {
  return {
    'aria-live': politeness,
    'aria-atomic': atomic,
    role: 'status'
  };
};

/**
 * Anuncia mensagem para leitores de tela
 */
export const announceToScreenReader = (
  message: string,
  politeness: 'polite' | 'assertive' = 'polite'
): void => {
  if (typeof window === 'undefined') return;

  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', politeness);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  // Remove o elemento após um tempo para evitar acúmulo
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
};

/**
 * Gerencia foco de teclado para modais e dialogs
 */
export class FocusTrap {
  private focusableElements: HTMLElement[] = [];
  private firstFocusableElement: HTMLElement | null = null;
  private lastFocusableElement: HTMLElement | null = null;
  private previouslyFocusedElement: HTMLElement | null = null;

  constructor(private container: HTMLElement) {
    this.updateFocusableElements();
  }

  private updateFocusableElements(): void {
    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]'
    ].join(', ');

    this.focusableElements = Array.from(
      this.container.querySelectorAll(focusableSelectors)
    ) as HTMLElement[];

    this.firstFocusableElement = this.focusableElements[0] || null;
    this.lastFocusableElement = 
      this.focusableElements[this.focusableElements.length - 1] || null;
  }

  public activate(): void {
    this.previouslyFocusedElement = document.activeElement as HTMLElement;
    
    if (this.firstFocusableElement) {
      this.firstFocusableElement.focus();
    }

    document.addEventListener('keydown', this.handleKeyDown);
  }

  public deactivate(): void {
    document.removeEventListener('keydown', this.handleKeyDown);
    
    if (this.previouslyFocusedElement) {
      this.previouslyFocusedElement.focus();
    }
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab') return;

    if (this.focusableElements.length === 0) {
      event.preventDefault();
      return;
    }

    if (event.shiftKey) {
      // Shift + Tab (volta)
      if (document.activeElement === this.firstFocusableElement) {
        event.preventDefault();
        this.lastFocusableElement?.focus();
      }
    } else {
      // Tab (avança)
      if (document.activeElement === this.lastFocusableElement) {
        event.preventDefault();
        this.firstFocusableElement?.focus();
      }
    }
  };
}

/**
 * Hook para detectar se o usuário está navegando por teclado
 */
export const useKeyboardNavigation = (): boolean => {
  if (typeof window === 'undefined') return false;

  const [isUsingKeyboard, setIsUsingKeyboard] = React.useState(false);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        setIsUsingKeyboard(true);
      }
    };

    const handleMouseDown = () => {
      setIsUsingKeyboard(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  return isUsingKeyboard;
};

/**
 * Verifica contraste de cores (simplificado)
 */
export const checkColorContrast = (
  foreground: string,
  background: string
): { ratio: number; wcagAA: boolean; wcagAAA: boolean } => {
  // Esta é uma implementação simplificada
  // Em produção, usar uma biblioteca como 'color-contrast-checker'
  
  const getLuminance = (color: string): number => {
    // Simplificado - normalmente precisaria converter hex/rgb para luminance
    return 0.5; // Placeholder
  };

  const fg = getLuminance(foreground);
  const bg = getLuminance(background);
  const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);

  return {
    ratio,
    wcagAA: ratio >= 4.5,
    wcagAAA: ratio >= 7
  };
};

/**
 * Aplica configurações de acessibilidade
 */
export const applyAccessibilityConfig = (config: AccessibilityConfig): void => {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;

  if (config.enableHighContrast) {
    root.classList.add('high-contrast');
  } else {
    root.classList.remove('high-contrast');
  }

  if (config.enableReducedMotion) {
    root.classList.add('reduce-motion');
  } else {
    root.classList.remove('reduce-motion');
  }

  if (config.enableFocusVisible) {
    root.classList.add('focus-visible');
  } else {
    root.classList.remove('focus-visible');
  }
};

/**
 * Constantes de acessibilidade
 */
export const A11Y_CONSTANTS = {
  ROLES: {
    BUTTON: 'button',
    LINK: 'link',
    HEADING: 'heading',
    LIST: 'list',
    LISTITEM: 'listitem',
    TAB: 'tab',
    TABPANEL: 'tabpanel',
    TABLIST: 'tablist',
    DIALOG: 'dialog',
    ALERT: 'alert',
    STATUS: 'status',
    BANNER: 'banner',
    MAIN: 'main',
    NAVIGATION: 'navigation',
    COMPLEMENTARY: 'complementary',
    CONTENTINFO: 'contentinfo'
  },
  KEYS: {
    ENTER: 'Enter',
    SPACE: ' ',
    TAB: 'Tab',
    ESCAPE: 'Escape',
    ARROW_UP: 'ArrowUp',
    ARROW_DOWN: 'ArrowDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight',
    HOME: 'Home',
    END: 'End',
    PAGE_UP: 'PageUp',
    PAGE_DOWN: 'PageDown'
  }
} as const;

// Import React apenas se necessário
import React from 'react';
