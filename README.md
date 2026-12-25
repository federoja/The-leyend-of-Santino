# The Legend of Santino para Nintendo Switch

Versión 0.17 — 25 de diciembre de 2026

**Para bajarlo:** entrá a [`santino.nro`](santino.nro) y tocá el botón de descarga (*Download raw file*).

**¿Ya tenés instalada la 0.16?** No hace falta bajar todo: bajá [`parche-0.16.pck`](parche-0.16.pck) (300 KB) y ponelo al lado del juego, en `switch/santino/`. Si en la pausa aparece el salvavidas de "Estoy trabado", quedó. Si no aparece, bajá el juego completo.

## Cómo ponerlo en la consola

1. Copiá `santino.nro` a la tarjeta, en `switch/santino/santino.nro` (reemplazá el que está).
2. Abrí el menú homebrew **manteniendo apretado R mientras abrís cualquier juego**. Así la consola le da toda la memoria. Desde el Álbum tiene mucho menos lugar.
3. La partida guardada no se pierde: está aparte, en `switch/santino/data`.

## Qué cambió en la 0.17

- **Santino ya no se cae al agua ni queda trabado** en la plaza de la Torre, las Montañas y los puentes. Las barandas ahora frenan de verdad, y si empuja contra una, se desliza en vez de quedarse duro.
- **"Estoy trabado" en la pausa** (el salvavidas): lo saca de donde está o lo lleva a cualquier tierra que ya conozca.
- **Rescate solo**: si igual queda encerrado, el juego lo devuelve a tierra firme. También al tocar Continuar, si la partida se guardó en un mal lugar.
- La sombra ya no sale para arriba como un pico al borde de las plataformas.

## Qué cambió en la 0.16

- **Menos trabajo para la consola, y se ve casi igual**, a partir del segundo examen:
  - Lo que está cerca de Santino se dibuja en pedazos más chicos: ya no se dibuja entero lo que queda detrás de la cámara.
  - Cuando algo tapa a Santino, se abre solo ese objeto y no todo el grupo de alrededor.
  - Lo que está lejos se pinta con muchas menos cuentas.
- **Resolución variable más rápida**: si no llega a 30 FPS baja la nitidez en un par de segundos, y si ni así alcanza deja de suavizar los bordes. Cuando sobra, vuelve sola. Se puede dejar fija en Opciones.
- **Examen de la consola más completo**: mide también cuánto cuesta cada tipo de cosa.
- **Arreglo**: si Santino cambiaba de tierra mientras Lola estaba oliendo un tesoro, el juego podía cerrarse.

## Qué cambió en la 0.15

- **Más liviano, y se ve igual**, a partir de lo que midió el examen en la consola:
  - Había tres telas transparentes del tamaño de la pantalla que se pintaban siempre, aunque no se vieran. Ahora solo se pintan cuando hacen falta.
  - Las piezas del mundo comparten los puntos que tenían repetidos. Cerca de las casas de la Pradera la placa calcula cuatro de cada diez puntos menos.
  - Pintar cada punto de la pantalla (sombra, niebla y luz) lleva menos cuentas.
- **Examen de la consola** más claro: dice la versión y cuánto tarda la lógica del juego.

## Qué cambió en la 0.14

- **Pausa nueva**: casilleros grandes con dibujo, para entenderla sin leer, con la postal de la tierra donde está Santino y lo que lleva juntado. Opciones, jugar de a dos y las preguntas también cambiaron.
- **Sin el botón Salir** en la portada: se sale con HOME, como en cualquier juego de la consola.
- **Otra forma de dibujar**: el juego mide las dos que tiene la primera vez que se entra al mundo, con la pantalla de carga puesta, y se queda con la más rápida. Ya no hace falta abrirlo tres veces.
- **Examen de la consola**: en Opciones, con "Ver FPS" en sí. Mide en unos segundos qué es lo que más pesa en ese lugar y lo muestra para sacarle una foto (también queda en `switch/santino/data/examen.txt`).
- **Arreglos en un archivo chico**: si al lado de `santino.nro` hay un parche con el número de la versión (por ejemplo `parche-0.17.pck`), el juego lo usa. No hace falta bajar todo de nuevo por un cambio chico.

## Qué cambió en la 0.13

- **Más fluido**, sin sacar nada de lo que se ve. El mundo está vuelto a cortar para que la consola dibuje menos, los personajes usan un cuerpo más liviano cuando están lejos (se nota más en el Valle del Recreo, que está lleno de chicos) y el juego ya no gasta tiempo en lo que está lejos y nadie mira.
- Con el botón **−** se ven los FPS y también en qué se va el tiempo (lógica, mandar y placa).

## Qué cambió en la 0.12

- **Voces para todo lo nuevo**: hablan Don Crayón y los Crayoncitos, y tienen audio los rincones, las misiones (los patitos, la carrera del abuelo y las luciérnagas), el arbolito de Navidad y la revancha de los tres jefes.
- **Más ayuda para el que todavía no lee**: Chispa dice en voz alta cómo se consigue cada traje, y también habla en el juego de llegar a diez y en el de ordenar las bolsas y los peces.

## Qué cambió en la 0.11

- **Los Crayoncitos**: 40 crayones chiquitos y vergonzosos escondidos por todas las tierras, cada uno de un color. Hay piedras raras para levantar, flores que saltan, globos para pinchar, carreras hasta un aro, brillitos que se escapan y Crayoncitos que corren de árbol en árbol. Cada uno da una semilla de color. Cuando hay uno cerca se lo oye reír y aparece en el mini mapa.
- **Don Crayón** vive al lado del crayón gigante de la Pradera y cambia las semillas por premios: un corazón más (3), la capa de colores (8), un brotecito para la cabeza (15), un Crayoncito que acompaña a Santino (25) y la corona de crayones con fiesta (40). También da pistas de dónde faltan.
- **Los rincones ahora tienen juegos**: pescar en el botecito, juntar caracoles en la playita, treparse a los fardos, espantar a los pájaros de los girasoles, descubrir qué se mueve en la canasta del picnic y tocar la canción de las piedras.

## Qué cambió en la 0.10

- **Menos tirones** al empezar la aventura, en la cinemática y al salir de la cueva: lo pesado se carga antes, en la pantalla del comienzo.
- **Pantallas de carga con dibujos**, cuatro como máximo: al abrir, al jugar o continuar, después de la cinemática (el dibujo de Santino) y al salir de la cueva. Entre una tierra y otra no hay ninguna.
- **El mundo ya no está vacío fuera de la Pradera**: bosquecitos, jacarandás, pinos, flores al costado de los caminos y totoras en las orillas. También hay más conejos, ovejas y pájaros.
- **Ocho rincones para descubrir**: el campo de girasoles, el picnic de los barriletes, el campamento, los fardos de paja, el botecito del abuelo, las piedras musicales, la playita y el puesto de limonada. Cada uno da monedas, y hay un premio por encontrar los ocho.
- **Mini mapa nuevo**: con los puentes, el agua de la Laguna, el arcoíris a la Torre, los árboles y un "?" donde hay un rincón sin descubrir.
- Al llegar al Bosque ya no se ve un pedazo de camino sin dibujo.

## Qué cambió en la 0.9

- **Animales nuevos**: conejos y ovejas en la Pradera, pájaros en la Pradera, el Pueblo y el Recreo, ardillas en el Bosque, pingüinos en las Montañas, patos y peces en la Laguna. Respiran, pestañean y pasean. Acercándose despacio, con **A** se los acaricia, y después siguen a Santino un rato. Los pájaros salen volando si corrés hacia ellos.
- **Nubes en el cielo**, que pasan despacio y toman el color de cada tierra. Cuando aparece la Nube de los Nervios se ponen negras. En el Bosque, que es de noche, hay estrellas.
- **Viento**: los árboles, las flores y los pastos se mueven.
- **Caras más limpias**: sin rayitas negras en la nariz y la boca, con una sonrisa bien dibujada y un borde de luz del lado del sol.
- **Títulos de capítulo** nuevos, con una raya que se abre.
- **Cámaras**: en los puentes ya no se mete un poste delante de la cara, el vuelo de la Laguna termina limpio y la cámara se arrima cuando Santino acaricia un animal.
- **Polvo** al correr y al caer, del color del piso.
- La Nube, cuando se hace amiga, también cambia de cara en los diálogos y festeja contenta.

## Qué cambió en la 0.8

- **Caras vivas.** Todos pestañean (también Chispa, Kira, Lola y los borrones), mueven la boca cuando hablan, sonríen con los ojos y giran la cabeza para mirar a Santino.
- **Gestos nuevos** según lo que dicen: señalan, se sorprenden, piensan, aplauden, se ríen. Los chicos hacen cosas solos mientras paseás, y Santino levanta los premios con las dos manos.
- **Cámaras de película.** En las charlas la cámara va con el que habla. Las presentaciones de cada tierra son vuelos nuevos, terminan con la cara de Santino y muestran al vecino que hay que ir a buscar. Ya no hay tomas congeladas ni saltos al terminar.
- **Los jefes** tienen entrada y derrota de cine, y se despiden contentos.
- **El final**: la Nube cambia de cara cuando se hace amiga, y la cámara da la vuelta al festejo.
- **Modelos rehechos**: el borrón, el borrón grande, el ladrón y el gólem tienen el cuerpo nuevo, liso y con el contorno limpio. Los otros bichos también se ven más prolijos.

Si algo se cierra o se traba, en `switch/santino/data/registro.txt` queda anotado qué estaba haciendo.
