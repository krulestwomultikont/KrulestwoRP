// Gdy strona nie może ruszyć, mówi dlaczego, zamiast pokazywać pusty ekran.
const blad = t => { const b = document.getElementById('blad'); b.textContent = t; b.hidden = false; };
if (location.protocol === 'file:') blad('Tej strony nie można otworzyć prosto z folderu, bo przeglądarka blokuje wtedy jej pliki. Uruchom plik „Podgląd archiwum TVKorona.cmd” w folderze Symulator.');
else { addEventListener('error', e => blad('Nie udało się wczytać archiwum. Odśwież stronę. ' + (e.message || ''))); addEventListener('unhandledrejection', e => blad('Nie udało się wczytać archiwum. Odśwież stronę. ' + (e.reason?.message || ''))); }
