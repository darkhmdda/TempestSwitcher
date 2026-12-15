// Se carga justo antes de tempest-switcher.js, en el mismo entorno aislado
// de la extensión. Le indica que corre como extensión: así toma el control
// si también hay una copia suelta del script y enciende la luz ambiental
// por defecto.
globalThis.__TEMPEST_RUNTIME__ = 'extension';
