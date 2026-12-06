# Zepp-lab

Laboratorio NOJU per quadranti e app Zepp OS. Il target di collaudo è Amazfit Active 2 Premium, corrispondente a `Amazfit Active 2 NFC (Round)` in Zeus.

| Progetto | App ID | Funzioni | Stato |
| --- | --- | --- | --- |
| NOJU Pulse Active 2 | 19372696 | Ora, batteria, frequenza cardiaca e animazione decorativa. | Build sperimentale, da provare sul dispositivo. |
| NOJU Stealth Active 2 | 19372697 | Quadrante monocromatico con ora grande, batteria e frequenza cardiaca, senza data. | Build sperimentale, da provare sul dispositivo. |
| NOJU GEO Active 2 | 19372698 | GPS a richiesta, gestione temporanea dello schermo e recupero dell'ultima posizione locale. | Build sperimentale, da provare sul dispositivo. |

I pacchetti storici sono in [STABLE](STABLE/) e [DEBUG/install](DEBUG/install/). Gli archivi originali sono in [SOURCE](SOURCE/). Il prototipo LKP con condivisione fra app e quadrante è in [DEBUG/lkp-pulse-v1](DEBUG/lkp-pulse-v1/). La nuova app GEO mostra la posizione salvata nella propria schermata.

## Compilare e verificare

Servono Node.js 24, Python 3.12 o successivo e il font DejaVu Sans Mono Bold. Su Ubuntu il font è nel pacchetto `fonts-dejavu-core` o `fonts-dejavu-mono`, a seconda della versione.

```sh
npm install --global @zeppos/zeus-cli@1.10.3
python -m pip install Pillow==13.0.0
node DEBUG/active2/geo.test.cjs
python DEBUG/active2/prepare.py
for project in geo pulse stealth; do
  (cd "build/active2/$project" && zeus build --target 'Amazfit Active 2 NFC (Round)') || break
done
python DEBUG/active2/verify.py
```

Per ripetere una build, usa una nuova directory di lavoro passandola come argomento a `prepare.py` e `verify.py`. Il workflow **Build Active 2 lab packages** esegue la suite GEO, verifica struttura, manifest e risorse dei pacchetti, poi pubblica gli ZAB negli artefatti della run. Gli ZAB di build sono in modalità `production` secondo Zeus. L'installazione di prova usa la modalità `preview`.

## Provare con Zepp e l'orologio

1. Su un computer con accesso ai servizi Zepp, accedi con `zeus login` e genera l'anteprima da `build/active2/geo`, `build/active2/pulse` o `build/active2/stealth`.
   ```sh
   zeus preview --local --target 'Amazfit Active 2 NFC (Round)'
   ```
2. Collega il telefono alla stessa rete del computer e abbina l'orologio in Zepp. In Zepp abilita la modalità sviluppatore da **Profilo → Impostazioni → Informazioni** premendo sette volte il logo. Scansiona il QR dall'app con il comando ancora in esecuzione.
3. Su entrambi i quadranti verifica ora, batteria e frequenza cardiaca. Su Pulse verifica l'animazione e il passaggio da e verso AOD. Su Stealth verifica il cuore statico e l'assenza della data.
4. Su GEO premi **RILEVA / STOP** all'aperto. Verifica che lo schermo resti acceso durante la ricerca, anche abbassando il polso, e torni alle impostazioni normali dopo fix, annullamento, timeout o uscita. Chiudi e riapri GEO e controlla che mostri **ULTIMA POSIZIONE SALVATA**. Riprova senza segnale e verifica che conservi il fix precedente.
5. Registra versione di Zepp, firmware, esito di scansione, installazione e prova sul dispositivo. Conserva gli esiti insieme all'identificativo della build.

GEO scrive solo nell'area dati dell'app. Alterna due file per conservare il fix precedente se la scrittura viene interrotta. I QR storici e le loro verifiche sono descritti in [QR](QR/).

Riferimenti [Anteprima Zepp](https://docs.zepp.com/docs/guides/quick-start/preview/) e [Zeus CLI](https://www.npmjs.com/package/@zeppos/zeus-cli).
