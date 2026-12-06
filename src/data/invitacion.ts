/**
 * Datos de la invitación: el pase de entrada y el ticket de la sección "Invite".
 * Lo que quede vacío ('') sale como "Por confirmar" o no se muestra.
 */
export const invitacion = {
  /**
   * Clave para entrar (en el pase del inicio). Vacía = solo botón "Entrar".
   * No importan mayúsculas, tildes ni espacios: "La Clave" = "laclave".
   * Es parte de la experiencia, no una protección real: queda en la página.
   */
  clave: "dbdaydec",

  /**
   * Clip que pregunta la clave, guardado en public/video/: "/video/password.mp4".
   * Vacío = sin video (el pase pide la clave directo).
   * Al tocar play el clip suena a pantalla completa, se congela en
   * `pausaEn` esperando la clave y, con la clave correcta, sigue hasta el
   * final y se funde con la página.
   */
  video: "/video/password.mp4",

  /** Segundo del clip donde se congela a esperar la clave. null = al final */
  pausaEn: 7 as number | null,

  /** Qué parte del video se ve cuando la pantalla lo recorta (teléfonos): "50% 50%" = el centro */
  encuadre: "50% 50%",

  /**
   * Subtítulos del clip: cada uno aparece en el segundo `desde` y se va en
   * `hasta` (sin `hasta`, queda hasta el siguiente). Si el clip se congela
   * con uno puesto, queda mientras esperan la clave.
   * `traduccion` (opcional) sale en chico debajo.
   */
  subtitulos: [
    {
      desde: 5.1,
      hasta: 7,
      texto: "What's the password?",
      traduccion: "¿Cuál es la contraseña?",
    },
  ] as {
    desde: number;
    hasta?: number;
    texto: string;
    traduccion?: string;
  }[],

  /**
   * Beat que suena de fondo en la página al terminar el clip, en loop,
   * guardado en public/audio/: "/audio/detalles.m4a". Vacío = sin beat.
   * Hay un vinilo chico en la esquina para pausarlo o volver a ponerlo.
   */
  beat: "/audio/detalles.m4a",

  /** Nombre del evento, grande en el ticket */
  titulo: "D's bday",

  /**
   * Fecha y hora, en formato AAAA-MM-DDTHH:MM:SS y la zona de Chile al final:
   * -03:00 en horario de verano (septiembre a abril), -04:00 en invierno.
   * Ej: '2026-12-20T21:00:00-03:00'
   */
  fecha: "2026-12-13T18:00:00-03:00",

  /** Nombre del lugar: "Mi casa", "Bar La Junta"… */
  lugar: "D's crib",

  /** Dirección: con ella se arma el link a Google Maps */
  direccion: "Cabildo 7185, Lo Espejo",

  /** Opcional: un link de Maps específico (si no, se usa la dirección) */
  maps: "",

  /** Opcional: "Cómodo", "All black"… */
  dressCode: "",

  /** Tu WhatsApp con código de país y sin "+" ni espacios: 56912345678 */
  whatsapp: "56973623194",

  /** Mensaje que queda escrito cuando tocan "Confirmo, voy" */
  mensajeWhatsapp: "Holaa, confirmo mi asistencia para el 13.12",
};
