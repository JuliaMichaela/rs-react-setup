import { useState } from 'react';

/** Demo button: makes this component throw while rendering, so the Error Boundary can catch it. */
export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Тестовая ошибка рендера');
  }

  return (
    <button type="button" className="secondary" onClick={() => setShouldThrow(true)}>
      Проверить ошибку
    </button>
  );
}
