import { definePreset, palette } from '@primeuix/themes'
import BasePreset from '@primeuix/themes/aura'

export default definePreset(BasePreset, {
  primitive: {
    // El nombre sigue la escala de la app, no el color de Aura: estos valores
    // salen de --color-u-primary-*, que hoy es la escala neutra.
    neutro: {
      50: 'var(--color-u-primary-50)',
      100: 'var(--color-u-primary-100)',
      200: 'var(--color-u-primary-200)',
      300: 'var(--color-u-primary-300)',
      400: 'var(--color-u-primary-400)',
      500: 'var(--color-u-primary-900)',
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
    // Las superficies de PrimeVue: fondos de card, drawer, dialogo y menu.
    // Aura viene con `slate`, que es una escala neutra con tinte azul, y por eso
    // el modo oscuro salia azul marino (#0f172a es slate-900). Esta apunta a la
    // escala de la app, que es gris puro.
    //
    // El paso 0 existe solo en las superficies: es el blanco de las tarjetas
    // sobre el fondo gris claro.
    superficie: {
      0: '#ffffff',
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
  },
  semantic: {
    primary: palette('{neutro}'),
    success: palette('{green}'),
    warn: palette('{orange}'),
    danger: palette('{red}'),
    focusRing: {
      width: '2px',
      color: '{primary.color}',
    },
    colorScheme: {
      light: {
        surface: palette('{superficie}'),
        // Aura usa el paso 500 como relleno del boton primario. En una escala
        // neutra ese paso es un gris medio, asi que el acento se toma del 900
        // (#1a1a1a). El hover aclara en vez de oscurecer: sobre un boton casi
        // negro, oscurecer no se percibe.
        primary: {
          color: '{primary.900}',
          contrastColor: '#ffffff',
          hoverColor: '{primary.800}',
          activeColor: '{primary.700}',
        },
        formField: {
          hoverBorderColor: '{primary.color}',
        },
      },
      dark: {
        surface: palette('{superficie}'),
        // El espejo del claro: alla el boton primario es casi negro con texto
        // blanco, aca es casi blanco con texto casi negro. Sin este bloque
        // Aura usa su paso 400 por defecto, que en una escala neutra es un
        // gris medio y deja el boton principal sin peso.
        primary: {
          color: '{primary.100}',
          contrastColor: '{primary.950}',
          hoverColor: '{primary.200}',
          activeColor: '{primary.300}',
        },
        formField: {
          hoverBorderColor: '{primary.color}',
        },
      },
    },
  },
})
