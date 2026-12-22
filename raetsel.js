/*
 * RÄTSELDATEN – hier kannst du die Fragen und Antworten austauschen.
 * Bei Bilderrätseln liegen die Bilder als PNG-Dateien im Ordner assets/.
 * Alternativ können die Pfade unten auf andere Dateiformate geändert werden.
 */
const GAME = {
  title: "Na, was denn?",
  dogs: [
    { name:"Australian Shepherd", position:"0% 0%" },
    { name:"Golden Retriever", position:"50% 0%" },
    { name:"Border Collie", position:"100% 0%" },
    { name:"Dackel", position:"0% 100%" },
    { name:"Mops", position:"50% 100%" }
  ],
  connection: [
    { clues:["Löwe","Storch","Hahn","Bär"], answer:"Pflanzennamen", explanation:"Löwenzahn · Storchschnabel · Hahnenfuß · Bärenklau" },
    { clues:["Insel","Freitag","Schiffbruch","Einsamkeit"], answer:"Robinson Crusoe", explanation:"Die Begriffe beschreiben das Brettspiel... oder auch den Roman von Daniel Defoe." },
    { clues:["Gabel","Spieß","Mühle","Fesselung"], answer:"Taktische Schachmotive", explanation:"Vier taktische Motive beim Schach." },
    { clues:["Brücken","Parks","Schnellstraßen","Schwimmbäder"], answer:"Robert Moses", explanation:"Bereiche, in denen Robert Moses New York nachhaltig geprägt hat – The Power Broker von Robert A. Caro." },
    { images:["assets/verbindung-1.jpeg","assets/verbindung-2.jpeg","assets/verbindung-3.jpeg","assets/verbindung-4.jpeg"],
      answer:"Die Zahl 24", explanation:"Klassische Kinofilme laufen mit 24 Bildern pro Sekunde, eine Erdumdrehung dauert ungefähr 24 Stunden, T.J. Trevelyan trägt die 24 und ein Adventskalender hat 24 Türchen." }
  ],
  fourth: [
    { clues:["Kiwi","Star","Strauß"], fourth:"Drossel", answer:"Vogelnamen mit einer zweiten Bedeutung", explanation:"Mögliche Lösung: Die Drossel ist auch ein technisches Bauteil. Andere richtig begründete Lösungen sind möglich(z.B. die Ente)." },
    { clues:["Wien","Bratislava","Budapest"], fourth:"Belgrad", answer:"Hauptstädte an der Donau", explanation:"In Fließrichtung der Donau: Wien, Bratislava, Budapest und Belgrad." },
    { clues:["Isar","Neckar","Weser"], fourth:"Rhein", answer:"Flüsse an DEL-Standorten", explanation:"Isar – München; Neckar – Mannheim; Weser – Bremerhaven; Rhein – Köln. Weitere passende Flüsse sind möglich." },
    { images:["assets/folge-1.jpeg","assets/folge-2.jpeg","assets/folge-3.jpeg","assets/folge-4.jpeg"],
      answer:"Sternbilder", explanation:"Großer Wagen (Einkaufswagen), Adler (Adler Mannheim), Leier (Musikinstrument). Mögliche Lösung: Kassiopeia (Schildkröte aus Momo)." },
    { clues:["Cäsar I","Gustav VIII","Gustav I"], fourth:"Cäsar VIII", answer:"Zielfelder des Königs bei einer Rochade", explanation:"Cäsar und Gustav stehen für die Linien c und g; I und VIII für die erste und achte Reihe. Damit ergeben sich c1, g8, g1 und c8." }
  ],
  wall: [
    { title:"Azul", words:["Fabrik","Mosaik","Wand","Boden"] },
    { title:"Harry Potter", words:["Stein","Kammer","Gefangener","Kelch"] },
    { title:"Altiplano", words:["Wolle","Silber","Kakao","Glas"] },
    { title:"...dorn", words:["Weiß","Schwarz","Sand","Kreuz"], explanation:"Weißdorn · Schwarzdorn · Sanddorn · Kreuzdorn" }
  ],
  consonants: [
    { clues:["Hunger","Seuchen","Krieg","Unsterblichkeit"], answer:"Homo Deus", explanation:"Zentrale Themen des Buchs von Yuval Noah Harari." },
    { clues:["Mistel","Stechpalme","Efeu","Waldkiefer"], answer:"Heimische immergrüne Pflanzen", explanation:"Sie bleiben auch im Winter grün." },
    { clues:["Petersilie","Dill","Koriander","Fenchel"], answer:"Doldenblütler", explanation:"Vier Gewürzpflanzen aus derselben Pflanzenfamilie." },
    { clues:["Offensichtlich","Attraktiv","Einfach","Befriedigend"], answer:"Atomic Habits", explanation:"Die vier Gesetze der Verhaltensänderung nach James Clear." }
  ],
  points: { connection:[5,3,2,1], fourth:[5,3,2], consonants:[5,3,2,1] },
  wallSeconds:180,
  finale: {
    sentence:"Meine Gäste haben Federn. Sie kommen und gehen, ohne sich anzumelden. Ich empfange sie ohne sie zu begrüßen und erzähle dir später davon.",
    question:"Wer bin ich?",
    answer:"Ein Vogelfutterhaus mit Kamera.",
    costs:{ frequency:2, position:3, hint:6 },
    hints:[
      "Ich bin meistens draußen zu finden und bleibe an einem festen Ort.",
      "Du kannst etwas über meine Besucher erfahren, auch wenn du gerade nicht da bist.",
      "Ich habe eine Linse – und etwas, das meine Gäste anlockt."
    ],
    // Sichtbare Buchstaben zu Beginn. _ bedeutet verdeckt.
    // Bei einer Änderung des Satzes kannst du diese Zeile entfernen;
    // dann wird automatisch etwa die Hälfte der Buchstaben verdeckt.
    mask:"M__n_ G_s__ _ab_n F_d_r_. S__ k_m__n _n_ g_h_n, _h_e s_c_ _n_u_e_d_n. _c_ _m_f_n_e s__ o_n_ s_e z_ b_g_ü__n u_d e_z_h__ d_r s_ä__r d_v_n."
  }
};
