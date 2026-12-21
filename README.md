# La aventura de Santino · Edición por capítulos

## Para jugar en Windows

Descomprimí la carpeta completa. Hacé doble clic en Jugar.cmd y dejá abierta la ventana que inicia el servidor. Necesitás Python 3.10 o posterior y un navegador con WebGL 2. Si ya tenés el servidor abierto, entrá a http://127.0.0.1:8199/juego/ desde el mismo navegador.

Cada navegador guarda su propia partida. Mantené el mismo puerto y perfil para retomarla. Saltar omite la introducción, pero conserva el tutorial de la cueva. Jugar pide confirmación antes de reemplazar una partida. Continuar retoma el último punto guardado.

## Sacar una foto

Abrí **Pausa** y tocá **Foto**. Podés hacerlo incluso en medio de un salto. Arrastrá la imagen para girar la cámara y juntá o separá dos dedos para cambiar el zoom. También podés usar los botones **+** y **−**.

Tocá **Paisaje** para ver lo que tiene adelante Santino o **Frente** para volver al retrato. **Postal** agrega o quita el marco con el nombre del lugar. Tocá la cámara roja y después **Guardar** para descargar la imagen en PNG. En el celu también podés mantener apretada la imagen. **Otra** vuelve al visor y **Volver** te deja en pausa.

En la compu podés girar con las flechas, acercar con la rueda del mouse, sacar la foto con **F** y salir con **Escape**. Las fotos quedan en tu dispositivo y no ocupan espacio en la partida.

## Paseos por las siete regiones

Con el servidor abierto, visitá http://127.0.0.1:8199/juego/?paseo para recorrer siete vistas sin abrir ni guardar una partida. Podés pausar la cámara, avanzar y retroceder con las flechas. Para salir, elegí Ir al menú o presioná Escape.

En la partida, al completar el tutorial, seguí las estrellas hasta el taller de Papá. Podés saltear la presentación de cada capítulo con Omitir o Escape.

Desde el paseo, tocá Ver el bosque o entrá a http://127.0.0.1:8199/juego/?paseo=bosque. La cámara muestra el puente de lápices, la biblioteca de Martina y los cinco cuentos. Ir al menú te devuelve a la partida normal. Los paseos no cambian el progreso.

## Elegir la ruta de las llaves

Cuando consigas la campana del Valle, tocá el mapa o el número de capítulo para abrir **Mi aventura**. Elegí **El pueblo (5A)** o **La laguna (5B)** y tocá **Guiame**. Seguí las estrellas hasta Juana o Lucía. Podés cambiar de rumbo desde el mismo cuaderno o cerrarlo con la X para mantener tu elección.

Al volver con **Continuar**, Chispa recuerda tu elección. Después de conseguir una llave te guía hacia la que falta. Con las dos, seguí el camino a la Torre.

## La Torre del Timbre

En la historia, conseguí las llaves del pueblo y la laguna. Cruzá el puente arcoíris del norte y acercate a los dos candados. Para ver la torre directamente tenés estas visitas independientes que no leen ni guardan tu partida.

- http://127.0.0.1:8199/juego/?paseo=torre muestra siete planos del edificio y las terrazas.
- http://127.0.0.1:8199/juego/?mision=torre empieza en el patio de los relojes.
- http://127.0.0.1:8199/juego/?mision=engranajes empieza en la primera escalera musical.

Limpiá los cuatro borrones, acercate al cofre y entrá por el portal. En cada escalera, tocá Saltar o Espacio una vez por campana. En la terraza, pisá SOL y después LUNA. El aro amarillo indica la siguiente letra. En el campanario, pisá un botón rojo y llamá a Kira con su retrato o Q. Buscá la llave grande y pasá por la puerta dorada.

Continuar en una partida normal recupera la sala, la última rueda alcanzada, las palabras terminadas y el acertijo de Kira. La visita rápida se descarta al salir. Las pruebas de la torre simulan la derrota de los borrones y usan posiciones predefinidas para las baldosas y los cofres. Los saltos usan el control del juego.

Para regenerar juego/relojeria.glb ejecutá `blender --background --factory-startup --python herramientas/relojeria.py`. La lógica está en juego/src/23-torre.js.

## El último timbre

En la plaza hay tres rondas de dos borrones. Si atacás sin moverte, Santino apunta al más cercano. Podés llamar a Kira y a Lola. El juego guarda cada ronda terminada y recuperás un corazón entre rondas. Al final, tocá el botón del timbre o usá Espacio para dar paso al festejo.

- http://127.0.0.1:8199/juego/?mision=nube empieza en el encuentro con la Nube de los Nervios.
- http://127.0.0.1:8199/juego/?mision=timbre permite ver el desenlace sin repetir el combate.

Estas visitas se descartan al salir. La historia normal entrega 50 monedas al completar el epílogo y permite seguir explorando.

## La Laguna de los Colores

Para explorar la laguna abrí http://127.0.0.1:8199/juego/?paseo=laguna. Para probar solamente el rescate usá http://127.0.0.1:8199/juego/?mision=michi. La visita empieza con la llave azul y se descarta al salir. El botón Paseo vuelve a las siete tomas de la laguna.

En la aventura principal se llega por el camino del este después de conseguir la campana del Valle. Las dos llaves se pueden buscar en cualquier orden. Hablá con Lucía en el muelle, soltá el joystick y tocá el botón de salto o Espacio. Esperá a aterrizar antes de cada toque. Hay cinco hojas y un último salto hasta la isla. Si preferís dirigir cada salto, mové el joystick o usá las teclas de movimiento al saltar. Al caer en el agua volvés a la última hoja o a tierra.

Acercate al gatito y al cofre del faro para recibir 40 monedas y la llave rosa. El puente de colores queda disponible para ir y volver. Llevá a Michi hasta el muelle y hablá con Lucía para conseguir la figurita de Tobías y otras 15 monedas. La aventura principal conserva los premios. El faro y la cascada son elementos del paisaje.

La geometría se puede regenerar con `blender --background --factory-startup --python herramientas/laguna.py`. El código de la escena y el salto asistido está en juego/src/19f-laguna.js. Las pruebas automáticas usan el botón de salto y posiciones predefinidas para verificar la caída al agua, el puente, el rescate y los premios.

## El Pueblo del Guardapolvo

Abrí http://127.0.0.1:8199/juego/?paseo=pueblo para ver las siete tomas. Elegí Jugar con Juana o entrá a http://127.0.0.1:8199/juego/?mision=juana para arrancar en la entrada del pueblo. Esta visita es independiente y el progreso se descarta al salir. Volver al paseo te lleva a las cámaras del pueblo.

En la historia, llegás después de conseguir la campana del Valle. Caminá hasta Juana y tocá el globo de diálogo. Las estrellas y el minimapa te guían por las calles. Buscá la pelota rosa en la panadería, la azul en la librería y la amarilla en la juguetería. Podés juntarlas en cualquier orden. Volvé con Juana para recibir la llave azul, una figurita y 15 monedas. En la plaza, los cuatro chicos dan 5 monedas cada uno al conocerlos. La escuela y los negocios se recorren por fuera. El tren es parte del paisaje.

Los modelos se regeneran con `blender --background --factory-startup --python herramientas/pueblo.py`. Las calles, el minimapa, los chorros de agua, el reloj y el tren se controlan desde juego/src/19e-pueblo.js. La prueba del pueblo comprueba las calles por muestreo, los premios y el destino de regreso a Juana. Usa traslados entre puntos y adelanta los diálogos.

## El Valle del Recreo

Abrí http://127.0.0.1:8199/juego/?paseo=valle para recorrer la feria y probar El eco del recreo sin leer ni escribir una partida. El botón de las campanas permite jugar tres melodías. Tocá las notas o usá las teclas 1, 2 y 3 cuando veas ¡Tu turno! Podés pedir que se repita la melodía. Escape o la cruz te devuelven al paseo.

En la historia, la llave del Gólem abre el portón. Entrá por el arcoíris, hablá con Tobías y corré detrás de los tres chicos con estrella. Después del Trompo Loco, tocá Kermés en el patio o apretá B para ver las medallas y elegir uno de los once puestos. El eco del recreo es un desafío extra con 15 monedas en la primera victoria. No hace falta ganarlo para completar la feria. La escuela, la rueda y el tobogán son parte del paisaje.

La geometría se regenera con `blender --background --factory-startup --python herramientas/recreo.py`. El archivo juego/src/21b-recreo.js organiza el patio, los carteles, la rueda, la cartilla y las campanas. Las pruebas del Valle usan una victoria simulada sobre el Trompo y verifican la entrega de premios de los puestos invocando su función de recompensa.

## Las Montañas de los Números

Abrí http://127.0.0.1:8199/juego/?paseo=montes para ver las siete tomas de las montañas sin cargar tu partida. También podés llegar desde el paseo del bosque.

Al vencer al Garabato, el lápiz mágico lleva a Santino junto al refugio. La transición se puede omitir. Hablá con Alena, recorré las diez estaciones en cualquier orden y volvé con ella. Después de recuperar los números del Borrón, podés practicar dos sumas antes de despertar al Gólem. Tocá una respuesta o escribí el número. La opción Seguir con la historia saltea el ejercicio. Bajá por el puente hacia el Valle del Recreo.

El archivo juego/montes.glb se genera con `blender --background --factory-startup --python herramientas/montes.py`. El sendero, el agua y el desafío se encuentran en juego/src/19d-montes.js. La prueba automática comprueba la llegada al omitir la escena, el tablero y su pendiente, la colección, las sumas y el premio del Gólem. Simula la victoria sobre los jefes y usa desplazamientos abreviados.

## El Bosque de las Letras

Cuando Papá repare el puente, cruzalo y hablá con Martina. Cada vocal tiene un medallón y una escultura sobre libros. Buscá el árbol, la estrella, el imán, el oso y las uvas en cualquier orden. El cartel superior colorea cada letra que juntás. Si necesitás una pista, tocá a Chispa o presioná H.

Volvé a la biblioteca con las cinco vocales. Después buscá a Fran al lado del atril. Recuperá las cuatro hojas con dibujos y lleváselas antes de volver a hablar con Martina.

## Álbum 3D

En el menú, tocá Personajes. Elegí un retrato para ver al personaje de cerca. Arrastrá para girarlo o usá Girar. Saludar activa el saludo o el salto de las perritas. Las flechas izquierda y derecha cambian de personaje y Escape vuelve al menú. El álbum se puede abrir directamente en http://127.0.0.1:8199/juego/personajes.html y no escribe en la partida.

## Controles

- En celular horizontal, usá la palanca y los botones que se iluminan. Arrastrá el fondo para girar la cámara.
- Con teclado, movete con WASD o las flechas y corré con Shift. Espacio salta. Q llama a Kira y E a Lola. Usá J para interactuar y C para rodar.
- H pide ayuda a Chispa. Cuando hay un destino definido, la cámara apunta hacia él y las estrellas indican la dirección. La guía no evita todos los obstáculos.
- M abre el cuaderno de capítulos. También se accede desde Pausa o desde la insignia del capítulo en exteriores. Podés consultar los objetivos de las otras regiones. Las misiones se completan jugando.
- P abre la pausa. Si el navegador capturó el mouse, Esc lo libera.

## La aventura

La salita presenta la historia. La cueva enseña a caminar, saltar, empujar y llamar a las perras. Después empieza la pradera familiar, seguida del bosque, las montañas y el recreo. El pueblo y la laguna contienen las dos llaves de la torre.

El guardado de la cueva usa etapas. En exteriores se conserva la posición sobre terreno estable, fuera de peleas, estructuras elevadas y minijuegos. En las demás situaciones se retoma el punto seguro anterior. Los datos permanecen en el navegador.

## Edición

El código fuente está en juego/src y el orden de los archivos en juego/src/orden.txt. Para volver a generar la página, ejecutá `python herramientas/armar.py` desde esta carpeta. El parámetro `--ver` comprueba que esté al día.

Las casas, las torres, el molino, la mesa de Papá y las piezas de la cueva están en juego/aldea.glb. Para regenerarlas, ejecutá `blender --background --factory-startup --python herramientas/aldea.py` con Blender 5.3. El juego controla las aspas, el reloj y el humo en juego/src/19b-aldea.js.

El bosque se regenera con `blender --background --factory-startup --python herramientas/bosque.py`. Este archivo y aldea.py comparten las formas básicas de herramientas/taller.py. Las ubicaciones de los cuentos y los senderos se definen en juego/src/01-base.js. El archivo juego/src/19c-bosque.js coloca los modelos de juego/bosque.glb.

El archivo juego/hitos.glb contiene siete carteles con colores de vértices. El generador reproducible está en herramientas/hitos.py y se ejecuta con Blender 5.3 en segundo plano. El juego no necesita Blender para correr.

La partida y el álbum usan los mismos modelos. Los ajustes de pose, párpados, labios y accesorios se aplican en juego/elenco.js. Los movimientos de las perritas están en juego/perritas.js. Las nueve piezas de juego/insignias.glb se regeneran con Blender en segundo plano mediante herramientas/accesorios.py. Las dos copias de la malla de Kira ya están limpias. Si volvés a importar la versión anterior, podés repetir la limpieza con Node desde herramientas/limpiar-kira.mjs.

Para alojar la versión web conservá juntas las carpetas juego, vendor y vista-previa. El servidor local solo acepta solicitudes del mismo equipo y no publica el juego. Para jugar en iPhone hace falta alojarlo en un servidor accesible desde el teléfono.

## Pruebas

La ruta /juego/?prueba ejecuta el recorrido automático con una partida independiente. Evalúa acciones y visita zonas mediante posiciones predefinidas. El tramo del bosque comprueba el paso libre por los caminos, los diálogos de Martina, la recolección sin duplicados, la lectura de las sílabas y la devolución de los dibujos a Fran. No equivale a jugar la historia completa de principio a fin. La opción ?liviano=1 reduce la calidad de inicio y las texturas en equipos con poca memoria.

## El dibujante
En Personajes, seleccioná a Santino y tocá Acercar. Podés elegir alegría, sorpresa,
miedo o tristeza. Tocá la expresión activa para volver al gesto en reposo.
Mové el puntero sobre la cara para guiar los ojos o arrastrá para girar el modelo.
En la partida, las expresiones se activan con frases y acciones del personaje.
El enlace directo es juego/personajes.html#expresiones dentro del servidor local.
Kira y Lola inclinan la cabeza cuando están atentas. Saludar activa su festejo.
Los detalles adicionales del pelo y el equipo se regeneran desde la raíz de Santino
con Blender 5.3 mediante `blender -b --factory-startup -P herramientas/dibujante.py`.

## Saludos de la familia y la seño
En Personajes, elegí un retrato y tocá Saludar para escuchar una frase del
personaje. Parar interrumpe el saludo. Si desactivaste las voces del juego,
vas a ver la frase escrita con el gesto. Acercar permite elegir entre cuatro
expresiones. Al volver a tocar la misma, el rostro vuelve al reposo.

Podés entrar directamente con juego/personajes.html seguido de #mama, #papa,
#abuelo, #abuela, #tio o #seno. Los saludos usan archivos de voces/mapa.json.
Para regenerar las prendas y accesorios desde la raíz del proyecto con Blender 5.3,
ejecutá `blender -b --factory-startup -P herramientas/familia.py`.

## Álbum de amigos

Desde el menú elegí Personajes y después Amigos. Podés entrar directamente con
juego/personajes.html#amigos. Seleccioná una cara, arrastrá para girar el modelo
o tocá Acercar para elegir alegría, sorpresa, miedo o tristeza.

En Saludar, Martina, Alena, Ramiro, Tobías y el kiosquero usan las grabaciones
del cuento si la voz está activa. Neytan y Lennon saludan con texto y gestos.
El álbum funciona sin iniciar una partida y conserva el avance de Santino.

Para volver a generar los accesorios y los retratos del grupo desde la carpeta
Santino usá Blender 5.3 y Python con Pillow y NumPy. El generador de retratos usa
la ruta de instalación estándar de Blender en Windows.

```
blender -b --factory-startup -P herramientas/compas.py
python herramientas/retratos.py --amigos
```

## El dibujo de Santino

Jugar inicia la aventura con La noticia, El secreto, El dibujo y El despertar.
Al cerrar la última conversación se habilita el primer paso del tutorial.
Saltar omite el cuento y mantiene el tutorial.

Para repetir la apertura sin tocar la partida elegí Ver cuento en el menú.
En esa visita el progreso del tutorial y del resto de la aventura no se guarda.
Menú permite salir y Continuar recupera tu partida normal.

Tocá la pantalla para avanzar de a una frase. El botón Auto espera a que termine
la voz. Pausar avance vuelve al control manual de los diálogos. Las animaciones
siguen su curso. En el celular usá la pantalla horizontal.

También podés abrir estas direcciones con el servidor en marcha.

* http://127.0.0.1:8199/juego/?cine reproduce el cuento desde la salita.
* http://127.0.0.1:8199/juego/?cine=despertar abre la escena de las perritas.
* http://127.0.0.1:8199/juego/?cine=tutorial empieza en el primer paso de la cueva.
