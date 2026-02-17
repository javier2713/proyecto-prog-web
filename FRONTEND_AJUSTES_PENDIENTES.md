
---

# 🔧 Ajustes Menores Pendientes — Frontend v2.0.0

> **Documento de Seguimiento de Problemas Técnicos**  
> Fecha: 12 de Febrero 2026  
> Estado: Identificados, Pendientes de Resolución  

---

## 📋 Resumen Ejecutivo

| Métrica | Valor |
|---------|-------|
| **Total de Problemas** | 10 |
| **Accesibilidad (WCAG)** | 4 problemas |
| **Estilos / CSS** | 5 problemas |
| **ARIA / Semántica** | 1 problema |
| **Severidad Alta** | 0 |
| **Severidad Media** | 4 |
| **Severidad Baja** | 6 |

**Estado del Proyecto:**
- ✅ **Funcionalidad:** 100% operativa
- ⚠️ **Calidad de Código:** Requiere ajustes menores
- 🎯 **Impacto en Producción:** NINGUNO (cosmético/accesibilidad)

---

## 🎯 Clasificación por Severidad

### 🟠 Media — Accesibilidad (4 problemas)

**Impacto:** Afecta usuarios con tecnologías asistivas (lectores de pantalla)  
**Prioridad:** Resolver antes de auditoría WCAG  
**Tiempo estimado:** 1-2 horas  

### 🟡 Baja — Estilos Inline (6 problemas)

**Impacto:** Mantenibilidad y consistencia del código  
**Prioridad:** Refactorización técnica  
**Tiempo estimado:** 30 minutos  

---

## 📊 Detalle de Problemas

### 1️⃣ Accesibilidad — Elementos `<select>` sin Nombre Accesible

**Severidad:** 🟠 Media  
**Tipo:** WCAG 2.1 - Criterio 4.1.2 (Name, Role, Value)  
**Archivos Afectados:**

#### Archivo 1: `UserForm.tsx`
```typescript
Línea: 1
Componente: Form con select de roles
```

**Problema:**
```jsx
<Form.Select>
  <option value="TECNICO">Técnico</option>
  <option value="INGENIERO">Ingeniero</option>
  <option value="ADMIN">Administrador</option>
</Form.Select>
```

**Solución Propuesta:**
```jsx
<Form.Select aria-label="Seleccionar rol de usuario">
  <option value="TECNICO">Técnico</option>
  <option value="INGENIERO">Ingeniero</option>
  <option value="ADMIN">Administrador</option>
</Form.Select>
```

---

#### Archivo 2: `ClientView.tsx`
```typescript
Línea: 1
Componente: Filtros de contratos
```

**Problema:**
Elementos select sin `aria-label` o `title` asociado.

**Solución Propuesta:**
Agregar atributo `aria-label` descriptivo en cada `<Form.Select>`.

---

#### Archivo 3: `UserCreate.tsx`
```typescript
Línea: 1
Componente: Selector de rol en creación de usuario
```

**Problema:**
Select de rol sin etiqueta accesible.

**Solución Propuesta:**
```jsx
<Form.Select 
  aria-label="Rol del nuevo usuario"
  value={role}
  onChange={...}
>
  ...
</Form.Select>
```

---

### 2️⃣ ARIA — Atributo `aria-expanded` con Expresión Inválida

**Severidad:** 🟠 Media  
**Tipo:** ARIA - Validación de Atributos  
**Archivo:** `LibreNmsBell.tsx`  
**Línea:** 38  

**Problema:**
```jsx
<button
  aria-expanded={open}  // ❌ Debe ser string "true" o "false"
  onClick={toggle}
>
```

**Solución:**
```jsx
<button
  aria-expanded={open ? "true" : "false"}  // ✅ Correcto
  onClick={toggle}
>
```

**Impacto:**
- Lectores de pantalla no interpretan correctamente el estado del dropdown
- Validación ARIA falla

---

### 3️⃣ Estilos Inline — Mover a CSS Externo

**Severidad:** 🟡 Baja  
**Tipo:** Mantenibilidad / Mejores Prácticas  
**Archivos Afectados:** 5  

#### Detalle por Archivo:

##### A) `ClientView.tsx` - Línea 260
```jsx
<tr style={{ cursor: 'pointer' }}>  // ❌ Inline style
```

**Solución:**
```css
/* ClientView.css */
.contract-row {
  cursor: pointer;
}
```

```jsx
<tr className="contract-row">  // ✅ Clase CSS
```

---

##### B) `Dashboard.tsx` - Línea 139
```jsx
<img 
  src={logoIcon} 
  style={{ height: '40px', marginRight: '10px' }}  // ❌
/>
```

**Solución:**
```css
/* Dashboard.css */
.dashboard-logo-icon {
  height: 40px;
  margin-right: 10px;
}
```

```jsx
<img src={logoIcon} className="dashboard-logo-icon" />  // ✅
```

---

##### C) `TicketsList.tsx` - Líneas 110 y 226

**Problema 1 - Línea 110:**
```jsx
<img 
  src={logoIcon} 
  style={{ height: '40px', marginRight: '10px' }}  // ❌
/>
```

**Problema 2 - Línea 226:**
```jsx
<tr 
  style={{ cursor: 'pointer' }}  // ❌
  onClick={...}
>
```

**Solución:**
```css
/* TicketList.css */
.ticket-header-logo {
  height: 40px;
  margin-right: 10px;
}

.ticket-row {
  cursor: pointer;
}

.ticket-row:hover {
  background-color: rgba(0, 0, 0, 0.05);
}
```

```jsx
<img src={logoIcon} className="ticket-header-logo" />
<tr className="ticket-row" onClick={...}>
```

---

##### D) `Users.tsx` - Líneas 122 y 208

**Problema 1 - Línea 122:**
```jsx
<img 
  src={logoIcon} 
  style={{ height: '40px', marginRight: '10px' }}  // ❌
/>
```

**Problema 2 - Línea 208:**
```jsx
<tr 
  style={{ cursor: 'pointer' }}  // ❌
  onClick={...}
>
```

**Solución:**
```css
/* Users.css */
.users-header-logo {
  height: 40px;
  margin-right: 10px;
}

.user-row {
  cursor: pointer;
}

.user-row:hover {
  background-color: rgba(0, 0, 0, 0.05);
}
```

```jsx
<img src={logoIcon} className="users-header-logo" />
<tr className="user-row" onClick={...}>
```

---

## 📝 Plan de Remediación

### Fase 1: Accesibilidad (Prioridad Alta)

**Objetivo:** Cumplir WCAG 2.1 Nivel AA  
**Tiempo Estimado:** 2 horas  
**Impacto en Usuarios:** Alto (tecnologías asistivas)  

**Tareas:**
1. ✅ **Arreglar ARIA en LibreNmsBell.tsx**
   - Cambiar `aria-expanded={open}` por `aria-expanded={open ? "true" : "false"}`
   - Validar con herramienta ARIA

2. ✅ **Agregar labels a todos los Select**
   - UserForm.tsx: `aria-label="Seleccionar rol de usuario"`
   - ClientView.tsx: `aria-label="Filtrar por estado de contrato"`
   - UserCreate.tsx: `aria-label="Rol del nuevo usuario"`

3. ✅ **Validar con axe DevTools**
   - Ejecutar auditoría de accesibilidad
   - Verificar que no queden problemas WCAG

**Criterio de Aceptación:**
- [ ] Cero errores de accesibilidad en axe DevTools
- [ ] Lector de pantalla (NVDA/JAWS) lee correctamente todos los elementos
- [ ] Navegación por teclado funciona al 100%

---

### Fase 2: Refactorización de Estilos (Prioridad Media)

**Objetivo:** Eliminar todos los estilos inline  
**Tiempo Estimado:** 30-45 minutos  
**Impacto en Usuarios:** Ninguno (solo código)  

**Tareas:**

1. ✅ **ClientView.tsx**
   - Crear clase `.contract-row` en ClientView.css
   - Reemplazar `style={{ cursor: 'pointer' }}`

2. ✅ **Dashboard.tsx**
   - Crear clase `.dashboard-logo-icon` en Dashboard.css
   - Reemplazar estilos inline del logo

3. ✅ **TicketsList.tsx**
   - Crear clases `.ticket-header-logo` y `.ticket-row`
   - Actualizar TicketList.css
   - Reemplazar ambos estilos inline

4. ✅ **Users.tsx**
   - Crear clases `.users-header-logo` y `.user-row`
   - Actualizar Users.css
   - Reemplazar ambos estilos inline

**Criterio de Aceptación:**
- [ ] Cero estilos inline en JSX (excepto los dinámicos necesarios)
- [ ] Build sin warnings de ESLint sobre inline styles
- [ ] Visual regression test pasa (no hay cambios visuales)

---

### Fase 3: Validación Final (Post-Remediación)

**Objetivo:** Confirmar que todo funciona correctamente  
**Tiempo Estimado:** 30 minutos  

**Checklist:**
- [ ] `npm run build` sin warnings
- [ ] Lighthouse Accessibility Score > 95
- [ ] axe DevTools: 0 problemas críticos
- [ ] Pruebas manuales con teclado
- [ ] Pruebas con lector de pantalla (opcional pero recomendado)
- [ ] Visual regression test completo

---

## 🔍 Análisis de Impacto

### Impacto en Producción: NINGUNO ❌

**Razón:**
- ✅ Todos los problemas son de **calidad de código** o **accesibilidad**
- ✅ No afectan la **funcionalidad** actual
- ✅ No causan **errores de runtime**
- ✅ No impactan **performance**

### Beneficios de Resolución

**A Corto Plazo:**
- ✅ Cumplimiento WCAG 2.1 Nivel AA
- ✅ Mejor experiencia para usuarios con discapacidades
- ✅ Código más limpio y mantenible

**A Largo Plazo:**
- ✅ Facilita auditorías de accesibilidad
- ✅ Reduce deuda técnica
- ✅ Mejor puntuación en Lighthouse
- ✅ Cumplimiento legal (si aplica)

---

## 📅 Cronograma Sugerido

| Fase | Duración | Fecha Sugerida | Responsable |
|------|----------|----------------|-------------|
| **Fase 1: Accesibilidad** | 2 horas | Sprint actual | Dev Frontend |
| **Fase 2: Estilos** | 45 min | Sprint actual | Dev Frontend |
| **Fase 3: Validación** | 30 min | Sprint actual | QA + Dev |
| **TOTAL** | ~3.5 horas | 1 día de trabajo | Equipo |

**Prioridad:** 🟡 Media (no bloquea producción)  
**Recomendación:** Resolver en próximo sprint de mantenimiento  

---

## 🛠️ Herramientas para Validación

### Accesibilidad
1. **axe DevTools** (Chrome Extension)
   - https://chrome.google.com/webstore/detail/axe-devtools/lhdoppojpmngadmnindnejefpokejbdd
   - Ejecutar auditoría completa en cada página

2. **Lighthouse** (Chrome DevTools)
   - Pestaña "Lighthouse" → Accessibility
   - Objetivo: Score > 95

3. **WAVE** (Web Accessibility Evaluation Tool)
   - https://wave.webaim.org/extension/
   - Validar ARIA y contraste

### Lectores de Pantalla (Opcional)
- **NVDA** (Windows, gratis): https://www.nvaccess.org/
- **JAWS** (Windows, de pago): https://www.freedomscientific.com/
- **VoiceOver** (macOS, integrado)

### Navegación por Teclado
**Test manual básico:**
- [ ] `Tab` / `Shift+Tab` navegación secuencial
- [ ] `Enter` / `Space` activación de controles
- [ ] `Esc` cerrar modales/dropdowns
- [ ] Focus visible en todos los elementos

---

## 📈 Métricas Pre y Post Remediación

### Estado Actual (Pre-Remediación)

| Métrica | Valor Actual |
|---------|--------------|
| Lighthouse Accessibility | ~92% |
| axe DevTools Issues | 10 problemas |
| ESLint Warnings | 10 warnings |
| WCAG 2.1 AA Compliance | No certificado |

### Objetivo (Post-Remediación)

| Métrica | Valor Objetivo |
|---------|----------------|
| Lighthouse Accessibility | ≥ 95% ✅ |
| axe DevTools Issues | 0 problemas ✅ |
| ESLint Warnings | 0 warnings ✅ |
| WCAG 2.1 AA Compliance | Certificable ✅ |

---

## 💡 Notas Adicionales

### Consideraciones Técnicas

1. **Compatibilidad con Lectores de Pantalla**
   - Los cambios de ARIA mejorarán la experiencia con NVDA/JAWS
   - Especialmente importante para usuarios con discapacidad visual

2. **Consistencia de Estilos**
   - Mover estilos a CSS externo facilita theming futuro
   - Mejor para dark mode / customización

3. **Performance**
   - Los cambios propuestos NO afectan performance
   - Algunos pueden mejorar ligeramente el bundle size

### Prevención Futura

**Para evitar estos problemas en nuevo código:**

1. **ESLint Rules**
   ```json
   {
     "rules": {
       "jsx-a11y/aria-props": "error",
       "jsx-a11y/aria-proptypes": "error",
       "react/forbid-dom-props": ["error", { "forbid": ["style"] }]
     }
   }
   ```

2. **Code Review Checklist**
   - [ ] Sin estilos inline (excepto dinámicos)
   - [ ] Todos los form controls tienen labels
   - [ ] ARIA attributes son strings válidos
   - [ ] Navegación por teclado funciona

3. **Testing Automatizado**
   - Agregar tests de accesibilidad con `jest-axe`
   - CI/CD: Lighthouse CI con threshold > 95

---

## 🎯 Conclusión

**Estado:** Identificados y Documentados ✅  
**Severidad General:** 🟡 Baja-Media  
**Bloquea Producción:** ❌ NO  
**Recomendación:** Resolver en sprint de mantenimiento  

**Estos ajustes NO son urgentes** pero mejoran significativamente:
- ✅ Accesibilidad para todos los usuarios
- ✅ Calidad y mantenibilidad del código
- ✅ Cumplimiento de estándares web (WCAG, ARIA)

**Tiempo Total de Implementación:** ~3.5 horas  
**ROI:** Alto (mejor UX + código más limpio)  

---

**Documento generado automáticamente**  
**Última actualización:** 12 de Febrero 2026  
**Versión del Proyecto:** v2.0.0  
**Responsable:** Equipo de Desarrollo Datra

---