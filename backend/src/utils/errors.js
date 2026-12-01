/** Errores de la API: código estable + mensaje claro (español o quechua) + acción sugerida. */
const MSG = {
  es: {
    NO_AUTENTICADO: 'Inicia sesión para continuar.',
    CREDENCIALES_INVALIDAS: 'No pudimos iniciar sesión. Revisa tu correo y contraseña e intenta nuevamente.',
    PROHIBIDO: 'No tienes permiso para realizar esta acción.',
    NO_ENCONTRADO: 'No encontramos lo que buscas.',
    YA_PROCESADA: 'La solicitud #{n} ya fue procesada.',
    STOCK_INSUFICIENTE: 'No se pudo procesar el pedido #{n}: «{p}» no tiene stock suficiente. Repón stock en Inventario e intenta nuevamente.',
    DATO_INVALIDO: 'Revisa los datos ingresados e intenta nuevamente.',
    DUPLICADO: 'Ese registro ya existe.',
    NO_SE_ELIMINA: 'Los productos no se eliminan: si ya no se vende, cambia su estado a «Descontinuado».',
    ESTADO_INVALIDO: 'Esta acción no se puede realizar porque la solicitud está «{estado}».',
    PRODUCTO_INACTIVO: 'El producto {sku} está descontinuado y no se puede solicitar.',
    REGISTRO_CERRADO: 'El registro está cerrado. Pide a un administrador que cree tu cuenta.',
    DEMASIADOS_INTENTOS: 'Demasiados intentos. Espera unos minutos e intenta nuevamente.',
    ERROR_INTERNO: 'Ocurrió un problema de nuestro lado. Intenta nuevamente en unos minutos.',
  },
  qu: { // provisional: revisar con hablantes
    NO_AUTENTICADO: 'Yaykuy, ruwayta puriykachinaykipaq.',
    CREDENCIALES_INVALIDAS: 'Mana yaykuyta atirqanchu. Correoykita pakasqa simiykitawan qhaway, huk kutitaq ruway.',
    PROHIBIDO: 'Kay ruwayta ruwanaykipaq mana saqisqachu kanki.',
    NO_ENCONTRADO: 'Maskasqaykita mana tarirqanchu.',
    YA_PROCESADA: '#{n} mañayqa ñam ruwasqa.',
    STOCK_INSUFICIENTE: 'Mana atirqanchu #{n} mañayta ruwayta: «{p}» mana stock sapa kanchu. Waqaychanapi yapay, huk kutitaq ruway.',
    DATO_INVALIDO: 'Willaykunata qhaway, huk kutitaq ruway.',
    DUPLICADO: 'Kayqa ñam qillqasqa kachkan.',
    NO_SE_ELIMINA: 'Rantikunata mana qichunkuchu: «Saqisqa» nisqata akllay.',
    ESTADO_INVALIDO: 'Kayta mana ruwayta atikunchu: mañayqa «{estado}» kachkan.',
    PRODUCTO_INACTIVO: '{sku} rantikunaqa saqisqam, mana mañayta atikunchu.',
    REGISTRO_CERRADO: 'Qillqachikuyqa wisq\'asqam. Kamachiqmanta mañakuy.',
    DEMASIADOS_INTENTOS: 'Achka kutita ruwarqanki. Wakin minututa suyay.',
    ERROR_INTERNO: 'Ñawpaqtam sasachakuy karqan. Qhipata huk kutitaq ruway.',
  },
};

export const mensaje = (lang, codigo, params = {}) =>
  (MSG[lang]?.[codigo] ?? MSG.es[codigo] ?? codigo).replace(/\{(\w+)\}/g, (_, k) => params[k] ?? '');

export class AppError extends Error {
  constructor(status, codigo, params = {}, accion) {
    super(codigo);
    Object.assign(this, { status, codigo, params, accion });
  }
}

/** Traduce los errores de PostgreSQL (incluidos los códigos TUxxx de schema.sql) a errores de la API. */
export function desdePg(e) {
  switch (e.code) {
    case 'TU404': return new AppError(404, 'NO_ENCONTRADO');
    case 'TU409': return new AppError(409, 'YA_PROCESADA', { n: (e.message.match(/\d+/) || [''])[0] });
    case 'TU400': return new AppError(400, 'DATO_INVALIDO');
    case 'TU001': return new AppError(405, 'NO_SE_ELIMINA');
    case '23505': return new AppError(409, 'DUPLICADO');
    case '23514': case '22P02': case '23502': case '23503': return new AppError(400, 'DATO_INVALIDO');
    default: return null;
  }
}
