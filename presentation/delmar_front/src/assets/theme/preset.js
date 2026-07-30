import { definePreset, palette } from "@primeuix/themes";
import BasePreset from "@primeuix/themes/aura";

export default definePreset(BasePreset, {
  primitive: {
    blue: {
      50: 'var(--color-u-primary-50)',
      100: 'var(--color-u-primary-100)',
      200: 'var(--color-u-primary-200)',
      300: 'var(--color-u-primary-300)',
      400: 'var(--color-u-primary-400)',
      500: 'var(--color-u-primary-500)',
      600: 'var(--color-u-primary-600)',
      700: 'var(--color-u-primary-700)',
      800: 'var(--color-u-primary-800)',
      900: 'var(--color-u-primary-900)',
      950: 'var(--color-u-primary-950)',
    },
    orange: {
      50: 'var(--color-u-warn-50)',
      100: 'var(--color-u-warn-100)',
      200: 'var(--color-u-warn-200)',
      300: 'var(--color-u-warn-300)',
      400: 'var(--color-u-warn-400)',
      500: 'var(--color-u-warn-500)',
      600: 'var(--color-u-warn-600)',
      700: 'var(--color-u-warn-700)',
      800: 'var(--color-u-warn-800)',
      900: 'var(--color-u-warn-900)',
      950: 'var(--color-u-warn-950)',
    },
    green: {
      50: 'var(--color-u-success-50)',
      100: 'var(--color-u-success-100)',
      200: 'var(--color-u-success-200)',
      300: 'var(--color-u-success-300)',
      400: 'var(--color-u-success-400)',
      500: 'var(--color-u-success-500)',
      600: 'var(--color-u-success-600)',
      700: 'var(--color-u-success-700)',
      800: 'var(--color-u-success-800)',
      900: 'var(--color-u-success-900)',
      950: 'var(--color-u-success-950)',
    },
    purple: {},
    red: {
      50: 'var(--color-u-danger-50)',
      100: 'var(--color-u-danger-100)',
      200: 'var(--color-u-danger-200)',
      300: 'var(--color-u-danger-300)',
      400: 'var(--color-u-danger-400)',
      500: 'var(--color-u-danger-500)',
      600: 'var(--color-u-danger-600)',
      700: 'var(--color-u-danger-700)',
      800: 'var(--color-u-danger-800)',
      900: 'var(--color-u-danger-900)',
      950: 'var(--color-u-danger-950)',
    },
    sky: {},
  },
  semantic: {
    primary: palette("{blue}"),
    success: palette("{green}"),
    warn: palette("{orange}"),
    danger: palette("{red}"),
    focusRing: {
      width: "2px",
      color: "{primary.color}",
    },
    colorScheme: {
      light: {
        surface: palette("{slate}"),
        formField: {
          hoverBorderColor: "{primary.color}",
        },
      },
      dark: {
        surface: palette("{slate}"),
        formField: {
          hoverBorderColor: "{primary.color}",
        },
      },
    },
  },
});
