import csv
S, C, K = "Santino 💭", "Chispa", "Kiosquero"
V = []
add = lambda q, t, i: V.append({"id": i, "personaje": q, "texto": t, "donde": "variante"})
for n in range(1, 5): add(S, f"💭 ¡Bien, Kira! ¡Encontraste un pedazo del mapa! Ya van {n} de 4.", "L004")
for n in range(1, 10): add(K, f"Estrellas fugaces... ¡qué lindas! Pero te las compro de a diez, pibe. Tenés {n}.", "L105")
for n in range(0, 5): add(C, f"Te faltan vocales. Tenés {n} de 5. ¡Buscá las luces!", "L149")
for nom in ("Ramiro", "Neytan", "Lennon"):
    for n in range(1, 4): add(C, f"¡Mancha, {nom}! Van {n} de 3.", "L204")
for n in range(1, 6): add(C, f"¡Kira y Lola te dan besitos! Se te cayeron {n} monedas. ¡A seguir!", "L206")
for k in ("Kira", "Lola"):
    add(C, f"¡{k} ya descansó y vuelve a la carga!", "L209"); add(C, f"{k} se cansó. Va a descansar un ratito.", "L210")
for n in range(1, 4): add(C, f"¡5 monedas! Te faltan {n} chicos para conocer.", "L225")
for j in ("el sapo", "la rayuela", "la carrera de embolsados", "las bolitas", "la escondida"): add(C, f"¡Ganaste {j}! Una medalla y 15 monedas.", "L238")
add(C, "¡Ya ganaste cinco juegos! ¡40 monedas de premio! Quedan 6 juegos más.", "L241")
for q in ("Pili", "Lauti"): add(C, f"¡Ganó {q}! Hablá con Lauti para la revancha.", "L325")
for b in ("Garabato", "Borrón Gigante", "Trompo Loco"): add(C, f"El {b} te espera. ¡Volvé cuando quieras!", "L356")
for n in range(1, 4): add(C, f"Te faltan {n} pelotitas. ¡Buscalas por el pueblo!", "L387"); add(C, f"Te faltan {n} hojas. ¡Están entre los lápices!", "L392")
for e in ("Juana", "Fran", "Lucía"): add(C, f"¡Las encontraste todas! Volvé con {e}.", "L403")
for n in range(1, 4): add(S, f"💭 ¡Una cueva secreta! 30 monedas. Ya encontré {n} de 3.", "L415")
for n in range(1, 3): add(S, f"💭 ¡Una manzana! Ya tengo {n} de 3.", "L430"); add(S, f"💭 ¡Una madera! Ya tengo {n} de 3.", "L434")
for n in range(1, 4): add(S, f"💭 ¡Un pedazo del mapa! Ya tengo {n} de 4.", "L433")
for n in range(1, 6): add(S, f"💭 ¡Un tesoro escondido! 25 monedas. Ya van {n} de 6.", "L438")
with open("C:/Users/Fede/Claude Code/probando celu/guion/variantes.csv", "w", encoding="utf-8-sig", newline="") as w:
    c = csv.DictWriter(w, ["id", "personaje", "texto", "donde"]); c.writeheader(); c.writerows(V)
print(len(V), sum(len(v["texto"]) for v in V))
