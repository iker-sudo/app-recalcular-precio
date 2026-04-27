# Respuesta: ¿Por qué falla el código de recálculo de total?

## Código problemático

```ts
export class ItemComponent {
  price = 100;
  quantity = signal(1);
  autoUpdate = false;  // ← NO es un signal!

  total = computed( () => {
      console.log('Computed signal: executed');
      if (this.update) {  // ← Error 1: debería ser this.autoUpdate
          return this.price * this.quantity();
      } else {
          return 0;
      }
  } );

  plus() {
    this.quantity.update(value => value + 1);
    this.autoUpdate = true;  // ← El computed NO se entera de este cambio
    console.log('Plus')
  }
}
```

## ¿Por qué falla?

### Problema 1: Error de tipado
Se usa `this.update` en lugar de `this.autoUpdate` en la condición del computed.

### Problema 2 (El principal): `autoUpdate` no es un signal

El computed solo rastrea **signals**. Cuando declaras:

```ts
autoUpdate = false;
```

Estas declarando una propiedad regular de TypeScript, NO un signal. Por lo tanto:

- Cuando ejecutas `this.autoUpdate = true`, el computed **NO** se re-evalúa
- Angular no detecta que esa propiedad ha cambiado
- El computed sigue mostrando el valor calculado anteriormente

## La solución

Convertir `autoUpdate` en un signal:

```ts
export class ItemComponent {
  price = 100;
  quantity = signal(1);
  autoUpdate = signal(false);  // ← AHORA es un signal

  total = computed( () => {
      console.log('Computed signal: executed');
      if (this.autoUpdate()) {  // ← Llamar como función
          return this.price * this.quantity();
      } else {
          return 0;
      }
  } );

  plus() {
    this.quantity.update(value => value + 1);
    this.autoUpdate.set(true);  // ← Usar .set() para actualizar el signal
    console.log('Plus')
  }
}
```

## Explicación

| Tipo | Definición | Comportamiento |
|------|-----------|----------------|
| **Propiedad regular** | `autoUpdate = false` | Angular no la rastrea |
| **Signal** | `autoUpdate = signal(false)` | Angular detecta cambios y re-evalúa computed/effects |

### Flujo correcto:
1. `autoUpdate` es un signal → Angular lo observa
2. Llamamos `this.autoUpdate.set(true)` → Angular detecta el cambio
3. El computed `total` se re-evalúa porque depende de `autoUpdate()`
4. El template se actualiza automáticamente

## Nota importante

**Regla fundamental:** Si usas una propiedad dentro de un `computed` o `effect`, debe ser un signal. Las propiedades regulares no triggering re-evaluaciones.