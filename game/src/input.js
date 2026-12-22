// Pointer and keyboard input in field coordinates.

export function attachInput(canvas, field, handlers) {
  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (field.w / rect.width),
      y: (event.clientY - rect.top) * (field.h / rect.height),
    };
  }
  canvas.addEventListener('pointerdown', (e) => handlers.onDown(toField(e)));
  window.addEventListener('keydown', (e) => handlers.onKey(e.key));
}
